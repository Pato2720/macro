package io.github.pato2720.masterfit

import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.os.Build
import androidx.activity.result.ActivityResult
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.PermissionController
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.ActiveCaloriesBurnedRecord
import androidx.health.connect.client.records.ExerciseSessionRecord
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.records.TotalCaloriesBurnedRecord
import androidx.health.connect.client.records.WeightRecord
import androidx.health.connect.client.request.AggregateGroupByPeriodRequest
import androidx.health.connect.client.request.AggregateRequest
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.time.TimeRangeFilter
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.ActivityCallback
import com.getcapacitor.annotation.CapacitorPlugin
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import java.time.Duration
import java.time.Instant
import java.time.LocalDate
import java.time.Period
import java.time.ZoneId

/**
 * Reads Health Connect, where Samsung Health (Galaxy Watch), Fitbit / Pixel Watch, Garmin Connect,
 * Google Fit and smart scales store their data. Only reads; nothing is written to Health Connect.
 *
 * leer() returns, per day: active kcal, workouts (with their active kcal) and steps, plus weights.
 */
@CapacitorPlugin(name = "Salud")
class SaludPlugin : Plugin() {

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main)
    private val contract = PermissionController.createRequestPermissionResultContract()

    private val pActive = HealthPermission.getReadPermission(ActiveCaloriesBurnedRecord::class)
    private val pTotal = HealthPermission.getReadPermission(TotalCaloriesBurnedRecord::class)
    private val pExercise = HealthPermission.getReadPermission(ExerciseSessionRecord::class)
    private val pWeight = HealthPermission.getReadPermission(WeightRecord::class)
    private val pSteps = HealthPermission.getReadPermission(StepsRecord::class)
    private val perms = setOf(pActive, pTotal, pExercise, pWeight, pSteps)

    private fun client() = HealthConnectClient.getOrCreate(context)

    private fun status(): String = when (HealthConnectClient.getSdkStatus(context)) {
        HealthConnectClient.SDK_AVAILABLE -> "ok"
        HealthConnectClient.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED -> "instalar"
        else -> "no"
    }

    private fun permJson(granted: Set<String>): JSObject {
        val o = JSObject()
        o.put("activas", granted.contains(pActive) || granted.contains(pTotal))
        o.put("entrenos", granted.contains(pExercise))
        o.put("peso", granted.contains(pWeight))
        o.put("pasos", granted.contains(pSteps))
        o.put("alguno", granted.any { perms.contains(it) })
        o.put("todos", granted.containsAll(perms))
        return o
    }

    @PluginMethod
    fun disponible(call: PluginCall) {
        val o = JSObject()
        o.put("estado", status())
        o.put("android", Build.VERSION.SDK_INT)
        call.resolve(o)
    }

    @PluginMethod
    fun permisos(call: PluginCall) {
        if (status() != "ok") { call.reject("Health Connect no está disponible", "NO_HC"); return }
        scope.launch {
            try { call.resolve(permJson(client().permissionController.getGrantedPermissions())) }
            catch (e: Exception) { call.reject(e.message ?: "error", "ERR", e) }
        }
    }

    @PluginMethod
    fun pedirPermisos(call: PluginCall) {
        if (status() != "ok") { call.reject("Health Connect no está disponible", "NO_HC"); return }
        val intent = contract.createIntent(context, perms)
        startActivityForResult(call, intent, "permisosResult")
    }

    @ActivityCallback
    fun permisosResult(call: PluginCall?, result: ActivityResult) {
        if (call == null) return
        scope.launch {
            try { call.resolve(permJson(client().permissionController.getGrantedPermissions())) }
            catch (e: Exception) { call.reject(e.message ?: "error", "ERR", e) }
        }
    }

    /** Opens Health Connect (its settings, where the person manages access) or its Play Store page to install it. */
    @PluginMethod
    fun abrir(call: PluginCall) {
        val act = activity
        try {
            if (status() == "ok") {
                val action = if (Build.VERSION.SDK_INT >= 34) "android.health.connect.action.MANAGE_HEALTH_PERMISSIONS"
                             else "androidx.health.ACTION_HEALTH_CONNECT_SETTINGS"
                val i = Intent(action)
                if (Build.VERSION.SDK_INT >= 34) i.putExtra(Intent.EXTRA_PACKAGE_NAME, context.packageName)
                try { act.startActivity(i) } catch (e: ActivityNotFoundException) {
                    act.startActivity(Intent("androidx.health.ACTION_HEALTH_CONNECT_SETTINGS"))
                }
            } else {
                val pkg = "com.google.android.apps.healthdata"
                val market = Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=$pkg&url=healthconnect%3A%2F%2Fonboarding"))
                market.setPackage("com.android.vending")
                market.putExtra("overlay", true)
                market.putExtra("callerId", context.packageName)
                try { act.startActivity(market) } catch (e: ActivityNotFoundException) {
                    act.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=$pkg")))
                }
            }
            call.resolve()
        } catch (e: Exception) { call.reject(e.message ?: "error", "ERR", e) }
    }

    @PluginMethod
    fun leer(call: PluginCall) {
        if (status() != "ok") { call.reject("Health Connect no está disponible", "NO_HC"); return }
        val dias = (call.getInt("dias") ?: 14).coerceIn(1, 60)
        val diasPeso = (call.getInt("diasPeso") ?: 90).coerceIn(1, 400)
        // basal kcal per day, used only when a watch writes total calories but not active ones
        val bmr = call.getDouble("bmr") ?: 0.0
        scope.launch {
            try {
                val c = client()
                val granted = c.permissionController.getGrantedPermissions()
                val zone = ZoneId.systemDefault()
                val today = LocalDate.now(zone)
                val start = today.minusDays((dias - 1).toLong()).atStartOfDay()
                val end = today.plusDays(1).atStartOfDay()
                val range = TimeRangeFilter.between(start, end)
                val now = Instant.now()

                val active = mutableMapOf<LocalDate, Double>()
                val total = mutableMapOf<LocalDate, Double>()
                val steps = mutableMapOf<LocalDate, Long>()

                if (granted.contains(pActive)) {
                    c.aggregateGroupByPeriod(AggregateGroupByPeriodRequest(setOf(ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL), range, Period.ofDays(1)))
                        .forEach { r -> r.result[ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL]?.let { active[r.startTime.toLocalDate()] = it.inKilocalories } }
                }
                if (granted.contains(pTotal)) {
                    c.aggregateGroupByPeriod(AggregateGroupByPeriodRequest(setOf(TotalCaloriesBurnedRecord.ENERGY_TOTAL), range, Period.ofDays(1)))
                        .forEach { r -> r.result[TotalCaloriesBurnedRecord.ENERGY_TOTAL]?.let { total[r.startTime.toLocalDate()] = it.inKilocalories } }
                }
                if (granted.contains(pSteps)) {
                    c.aggregateGroupByPeriod(AggregateGroupByPeriodRequest(setOf(StepsRecord.COUNT_TOTAL), range, Period.ofDays(1)))
                        .forEach { r -> r.result[StepsRecord.COUNT_TOTAL]?.let { steps[r.startTime.toLocalDate()] = it } }
                }

                // workouts, de-duplicated when two apps (e.g. Samsung Health and Google Fit) record the same session
                data class W(val day: LocalDate, val start: Instant, val end: Instant, val name: String, val min: Long, var kcal: Double, val app: String)
                val workouts = mutableListOf<W>()
                if (granted.contains(pExercise)) {
                    val recs = c.readRecords(ReadRecordsRequest(ExerciseSessionRecord::class, range)).records.sortedBy { it.startTime }
                    for (s in recs) {
                        val dup = workouts.any { o ->
                            val ov = Duration.between(maxOf(o.start, s.startTime), minOf(o.end, s.endTime)).toMinutes()
                            val len = Duration.between(s.startTime, s.endTime).toMinutes().coerceAtLeast(1)
                            ov * 2 >= len
                        }
                        if (dup) continue
                        val min = Duration.between(s.startTime, s.endTime).toMinutes()
                        val title = s.title?.trim().orEmpty()
                        workouts.add(W(s.startTime.atZone(zone).toLocalDate(), s.startTime, s.endTime,
                            if (title.isNotEmpty()) title else nombreTipo(s.exerciseType), min, 0.0, s.metadata.dataOrigin.packageName))
                    }
                    for (w in workouts) {
                        val f = TimeRangeFilter.between(w.start, w.end)
                        var k = 0.0
                        if (granted.contains(pActive)) {
                            k = c.aggregate(AggregateRequest(setOf(ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL), f))[ActiveCaloriesBurnedRecord.ACTIVE_CALORIES_TOTAL]?.inKilocalories ?: 0.0
                        }
                        if (k <= 0 && granted.contains(pTotal)) {
                            val t = c.aggregate(AggregateRequest(setOf(TotalCaloriesBurnedRecord.ENERGY_TOTAL), f))[TotalCaloriesBurnedRecord.ENERGY_TOTAL]?.inKilocalories ?: 0.0
                            k = (t - bmr * w.min / 1440.0).coerceAtLeast(0.0)
                        }
                        w.kcal = k
                    }
                }

                val arr = JSArray()
                var d = today.minusDays((dias - 1).toLong())
                while (!d.isAfter(today)) {
                    val o = JSObject()
                    o.put("fecha", d.toString())
                    var act: Double? = active[d]
                    var estimada = false
                    if ((act == null || act <= 0.0) && total[d] != null && bmr > 0) {
                        // only total calories for this day: active = total minus resting energy for the hours counted
                        val dayStart = d.atStartOfDay(zone).toInstant()
                        val frac = if (d == today) Duration.between(dayStart, now).toMinutes() / 1440.0 else 1.0
                        act = (total[d]!! - bmr * frac).coerceAtLeast(0.0)
                        estimada = true
                    }
                    if (act != null) o.put("activa", Math.round(act)) else o.put("activa", org.json.JSONObject.NULL)
                    o.put("estimada", estimada)
                    steps[d]?.let { o.put("pasos", it) }
                    val ws = JSArray()
                    workouts.filter { it.day == d }.forEach { w ->
                        val wo = JSObject()
                        wo.put("nombre", w.name); wo.put("min", w.min); wo.put("kcal", Math.round(w.kcal)); wo.put("app", w.app)
                        ws.put(wo)
                    }
                    o.put("entrenos", ws)
                    arr.put(o)
                    d = d.plusDays(1)
                }

                val pesos = JSArray()
                if (granted.contains(pWeight)) {
                    val wStart = today.minusDays((diasPeso - 1).toLong()).atStartOfDay()
                    val recs = c.readRecords(ReadRecordsRequest(WeightRecord::class, TimeRangeFilter.between(wStart, end))).records
                    val perDay = linkedMapOf<LocalDate, Double>()
                    recs.sortedBy { it.time }.forEach { perDay[it.time.atZone(zone).toLocalDate()] = it.weight.inKilograms } // last of the day wins
                    perDay.forEach { (k, v) -> val p = JSObject(); p.put("fecha", k.toString()); p.put("kg", Math.round(v * 10) / 10.0); pesos.put(p) }
                }

                val out = JSObject()
                out.put("dias", arr)
                out.put("pesos", pesos)
                out.put("permisos", permJson(granted))
                call.resolve(out)
            } catch (e: SecurityException) {
                call.reject("Faltan permisos de Health Connect", "PERM", e)
            } catch (e: Exception) {
                call.reject(e.message ?: "No pude leer Health Connect", "ERR", e)
            }
        }
    }

    private fun nombreTipo(t: Int): String = when (t) {
        ExerciseSessionRecord.EXERCISE_TYPE_WALKING -> "Caminata"
        ExerciseSessionRecord.EXERCISE_TYPE_HIKING -> "Senderismo"
        ExerciseSessionRecord.EXERCISE_TYPE_RUNNING -> "Correr"
        ExerciseSessionRecord.EXERCISE_TYPE_RUNNING_TREADMILL -> "Correr en caminadora"
        ExerciseSessionRecord.EXERCISE_TYPE_BIKING -> "Bicicleta"
        ExerciseSessionRecord.EXERCISE_TYPE_BIKING_STATIONARY -> "Bicicleta fija"
        ExerciseSessionRecord.EXERCISE_TYPE_STRENGTH_TRAINING -> "Fuerza"
        ExerciseSessionRecord.EXERCISE_TYPE_WEIGHTLIFTING -> "Pesas"
        ExerciseSessionRecord.EXERCISE_TYPE_CALISTHENICS -> "Funcional"
        ExerciseSessionRecord.EXERCISE_TYPE_HIGH_INTENSITY_INTERVAL_TRAINING -> "HIIT"
        ExerciseSessionRecord.EXERCISE_TYPE_YOGA -> "Yoga"
        ExerciseSessionRecord.EXERCISE_TYPE_PILATES -> "Pilates"
        ExerciseSessionRecord.EXERCISE_TYPE_SWIMMING_POOL -> "Natación en alberca"
        ExerciseSessionRecord.EXERCISE_TYPE_SWIMMING_OPEN_WATER -> "Natación"
        ExerciseSessionRecord.EXERCISE_TYPE_DANCING -> "Baile"
        ExerciseSessionRecord.EXERCISE_TYPE_ELLIPTICAL -> "Elíptica"
        ExerciseSessionRecord.EXERCISE_TYPE_ROWING_MACHINE -> "Remo"
        ExerciseSessionRecord.EXERCISE_TYPE_STAIR_CLIMBING_MACHINE -> "Escaladora"
        ExerciseSessionRecord.EXERCISE_TYPE_BOOT_CAMP -> "Bootcamp funcional"
        else -> "Entrenamiento"
    }
}
