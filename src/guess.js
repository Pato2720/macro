function guessType(name){const n=String(name).toLowerCase();
  if(/camin|walk|senderismo|hik/.test(n))return "caminar";if(/corr|carrera|run|trote/.test(n))return "correr";if(/bici|cicl|cycl|spinning/.test(n))return "bici";
  if(/fuerza|strength|pesas|funcional/.test(n))return "fuerza";if(/hiit|interval|cross/.test(n))return "hiit";if(/yoga/.test(n))return "yoga";
  if(/pilates/.test(n))return "pilates";if(/nata|swim/.test(n))return "natacion";if(/baile|danc|zumba/.test(n))return "baile";if(/el[ií]ptic|ellip/.test(n))return "eliptica";return "otro"}