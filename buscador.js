// Dominios de la organización, para listarlos como internos. Ej.: 'empresa.com.uy'
const DOMINIOS_PROPIOS = [];
const UMBRAL_LENTO_MS = 5000;

const URL = /\b(?!(?:file|jar|vfs|classpath):)(?:jdbc:[a-z0-9:]+|[a-z][a-z0-9+.-]{0,30}):\/\/(?=[^\s"'<>/]|\/)(?:\[[0-9a-f:.%]+\])?[^\s"'<>\[\]{}|\\^`]*/gi;
const HOST_PUERTO = /\b(?:(?:\d{1,3}\.){3}\d{1,3}|(?:[a-z0-9-]{1,63}\.){1,20}[a-z]{2,24}):\d{2,5}\b/gi;
// Sin punto o sin puerto solo se aceptan si el texto habla de una conexión
const HOST_CONECTADO = /(?:\b(?:connect(?:ion|ing|ed)?(?:\s+timed\s+out)?(?:\s+to)?|conectar(?:se)?(?:\s+a)?|conectando(?:\s+a)?|conexi[óo]n\s+(?:a|con)|ECONNREFUSED|ETIMEDOUT)\b\s+|@(?:\/\/)?)\/?((?:(?:\d{1,3}\.){3}\d{1,3}(?::\d{1,5})?|[a-z][a-z0-9_.-]*:\d{2,5}))\b/gi;
const HOST_SIN_RESOLVER = /(?:UnknownHostException:|Unknown host:?|ENOTFOUND)\s+([a-z0-9][a-z0-9_-]*(?:\.[a-z0-9_-]+)*)/i;
// Evita tomar "Clase.java:45" de un stack trace como host:puerto
const ARCHIVO_FUENTE = /\.(java|kt|js|ts|py|cs|go|rb|php|c|cpp|dll|log|txt|xml|json):\d+$/i;
const CLASE_JAVA = /\.[A-Z]\w*:\d+$/;
// Los namespaces XML de un mensaje SOAP parecen URLs pero no son conexiones
const NAMESPACE = /xmlns(?::\w+)?\s*=\s*["'][^"']*["']|https?:\/\/(?:schemas\.xmlsoap\.org|www\.w3\.org|java\.sun\.com|xmlns\.jcp\.org)[^\s"'<>]*/gi;
const RED_INTERNA = /^(?:localhost$|127\.|10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)|^[^.]+$|\.(?:local|lan|corp|intra|intranet|internal|interno|localdomain)$|(?:^|\.)(?:intranet|internal|interno)\./i;

const CODIGOS_HTTP = [
  /(?:HTTP(?:\/\d(?:\.\d)?"?)?|status(?:[ _]?code)?|response(?:[ -]code)?|respuesta|c[óo]digo|code)\s*[=:]?\s*([1-5]\d\d)\b/i,
  /\b([1-5]\d\d) (?:OK|Created|Accepted|No Content|Moved|Found|Not Modified|Bad Request|Unauthorized|Forbidden|Not Found|Internal|Bad Gateway|Service|Gateway)/i,
  /(?:->|=>|\b(?:GET|POST|PUT|PATCH|DELETE|HEAD)\b.*?)\s([1-5]\d\d)\b(?!\s?ms)/
];
const SOAP_FAULT = /soap ?fault|<\w+:Fault\b/i;
const FALLO = /fail|error(?:es)?\b|exception\b|\b(?:SEVERE|GRAVE|FATAL)\b|refused|reset\b|rejected|broken pipe|no route to host|timed[ -]?out|timeout(?!\s*[=:])|unreachable|unknown ?host|\bECONN|ENOTFOUND|ETIMEDOUT|EHOSTUNREACH|denied|unauthorized|forbidden|could not|cannot|unable to|not connected|no se pudo|no responde|sin respuesta|agotado|fall[óo]|rechaz/i;
const EXITO = /\b(?:ok|success(?:ful(?:ly)?)?|succeeded|connected|established|completed|exitos[ao]|conectad[oa])\b/i;
const CONTINUACION = /^(?:\s+|Caused by|[\w.]+(?:Exception|Error)\b)/;
const LINEA_DE_ERROR = /\b(?:ERROR|SEVERE|GRAVE|FATAL)\b|^(?:Caused by: )?[\w.$]+(?:Exception|Error)\b/;
const FECHA = /^[\d\sT:.,/-]+|^\d\d-\w{3}-\d{4} [\d:.]+\s*/;
const PILA = /^\s+(?:at |\.\.\.)/;
const NOMBRE_ERROR = /\b\w+Exception\b|\bE(?:CONN\w+|NOTFOUND|TIMEDOUT|HOSTUNREACH)\b/;

const FECHA_HORA = /^\[?(\d{4}-\d\d-\d\d[ T]\d\d:\d\d:\d\d|\d\d-\w{3}-\d{4} \d\d:\d\d:\d\d|\d\d\/\d\d\/\d{4} \d\d:\d\d:\d\d|\d\d:\d\d:\d\d)/;
const MESES = ['jan|ene', 'feb', 'mar', 'apr|abr', 'may', 'jun', 'jul', 'aug|ago', 'sep|set', 'oct', 'nov', 'dec|dic'];
const DURACION = /(\d+(?:\.\d+)?)\s?(ms|segundos|seconds|seg|s)\b/i;
// Un timeout configurado no es lo que tardó la respuesta
const TIEMPO_CONFIGURADO = /timeout\s*[=:]\s*\d+\s?\w*/gi;
const CLASE = /(?<![\w.])(?:[a-z][a-z0-9_]*\.){2,}[A-Z]\w*/g;

const PROBLEMAS = [
  ['Base de datos', /ORA-\d{5}|SQLState|SQL\w*Exception|JDBCConnectionException|Cannot get a connection|pool exhausted|PoolExhaustedException|IJ000453|Unable to get managed connection|deadlock/i],
  ['Memoria', /OutOfMemoryError|GC overhead limit|Java heap space/],
  ['Despliegue', /WFLYCTL0013|WFLYCTL0080|WFLYSRV0021|MSC000001|Error deploying|startup failed|Error (?:filter|listener)Start/],
  ['Hilos trabados', /may be stuck|ARJUNA012117|ARJUNA012095/],
  ['Certificados vencidos', /CertificateExpiredException|certificate (?:has )?expired/i]
];

const CAUSAS = {
  CertificateExpiredException: 'Certificado vencido',
  ConnectException: 'Conexión rechazada',
  ECONNREFUSED: 'Conexión rechazada',
  SocketTimeoutException: 'Tiempo de espera agotado',
  ETIMEDOUT: 'Tiempo de espera agotado',
  UnknownHostException: 'No se resuelve el host',
  ENOTFOUND: 'No se resuelve el host',
  SSLHandshakeException: 'Error de certificado SSL'
};
// Se aplican a todo lo que sale por pantalla o al informe; la detección usa el texto original
const SECRETOS = [
  [/(\/\/)[^/\s"'<>]*@/g, '$1***@'],
  [/(thin:)[^/@\s]+\/[^@\s]+@/gi, '$1***@'],
  [/\?[^\s"'<>]+/g, '?***'],
  [/\b(bearer|basic)\s+[\w.~+/=-]+/gi, '$1 ***'],
  [/\b((?:set-)?cookie\s*:\s*).+/gi, '$1***'],
  [/((?:password|passwd|pwd|contrase[ñn]a|clave|secret|token|api[_-]?key|authorization|credential|sessionid)[\w.-]*["']?(?:\s*[=:]\s*|\s+(?:is|es)\s+)["']?)(?!\*|bearer\b|basic\b)[^\s,;&"'<>]+/gi, '$1***'],
  [/(<(?:\w+:)?(?:password|passwd|clave|token|secret)\b[^>]*>)[^<]+/gi, '$1***'],
  [/\beyJ[\w-]+\.[\w-]+\.[\w-]+/g, '***'],
  // Cadenas largas que mezclan letras y números: tokens y claves sin etiqueta
  [/(?<![\w-])(?=[\w-]{0,200}\d)(?=[\w-]{0,200}[a-z])[\w-]{24,}/gi, '***'],
  [/[\w.+-]{1,64}@[\w-]{1,63}(?:\.[\w-]{1,63}){1,8}/g, '***@***'],
  [/\b\d\.\d{3}\.\d{3}-\d\b/g, '***'],
  [/\b((?:ci|c\.i\.|c[ée]dula|documento|doc|dni)\b["']?\s*[=:]?\s*["']?)\d{6,9}(?:-\d)?/gi, '$1***'],
  [/\b[3-6]\d{3}(?:[ -]?\d){9,15}\b/g, '***']
];

const ESTADOS = { ok: 'OK', fallo: 'FALLÓ', duda: 'Sin dato' };

const $ = id => document.getElementById(id);
let archivos = [];
let intentos = [];
let sueltos = [];
let problemas = [];

async function detectarCodificacion(archivo) {
  const inicio = new Uint8Array(await archivo.slice(0, 65536).arrayBuffer());
  if (inicio[0] === 0xff && inicio[1] === 0xfe) return 'utf-16le';
  if (inicio[0] === 0xfe && inicio[1] === 0xff) return 'utf-16be';
  // UTF-16 sin BOM: como UTF-8 sería válido, pero no se encontraría nada
  const ceros = paridad => inicio.filter((b, i) => i % 2 === paridad && !b).length > inicio.length / 5;
  if (ceros(1)) return 'utf-16le';
  if (ceros(0)) return 'utf-16be';
  try {
    // stream: true evita fallar si el corte parte un carácter
    new TextDecoder('utf-8', { fatal: true }).decode(inicio, { stream: true });
    return 'utf-8';
  } catch {
    return 'windows-1252';
  }
}

// Lee por partes para que un log de cientos de MB no se cargue entero en memoria
async function* leerLineas(archivo) {
  const decodificador = new TextDecoderStream(await detectarCodificacion(archivo));
  const lector = archivo.stream().pipeThrough(decodificador).getReader();
  let resto = '';
  for (;;) {
    const { value, done } = await lector.read();
    if (done) break;
    const partes = (resto + value).split('\n');
    resto = partes.pop();
    for (const parte of partes) yield parte.replace(/\r$/, '');
  }
  if (resto) yield resto;
}

function extraerUrls(linea) {
  const limpia = linea.replace(/\\\//g, '/').replace(NAMESPACE, ' ');
  const urls = limpia.match(URL) || [];
  // Lo que queda fuera de las URLs puede nombrar otros destinos
  const resto = limpia.replace(URL, ' ');
  const hosts = [
    ...(resto.match(HOST_PUERTO) || []),
    ...Array.from(resto.matchAll(HOST_CONECTADO), m => m[1])
  ].filter(h => !ARCHIVO_FUENTE.test(h) && !CLASE_JAVA.test(h));
  const sinResolver = resto.match(HOST_SIN_RESOLVER)?.[1];
  if (sinResolver && !urls.some(u => u.includes(sinResolver))) hosts.push(sinResolver);

  // Sin parámetros ni credenciales, para agrupar y no listar tokens
  const halladas = [...urls, ...hosts].map(url => url
    .replace(/[?#].*$/, '')
    .replace(/;jsessionid=[^/]*/i, '')
    .replace(/\/\/[^/]*@/, '//')
    .replace(/[.,;:)]+$/, ''));
  return [...new Set(halladas)];
}

function clasificar(linea) {
  const texto = linea.replace(URL, ' ');
  for (const patron of CODIGOS_HTTP) {
    const codigo = texto.match(patron)?.[1];
    if (codigo) return { estado: codigo >= '400' ? 'fallo' : 'ok', http: codigo };
  }
  if (FALLO.test(texto) || SOAP_FAULT.test(texto)) return { estado: 'fallo' };
  if (EXITO.test(texto)) return { estado: 'ok' };
  return null;
}

function crearIntento(archivo, numero, texto, urls) {
  const resultado = clasificar(texto);
  return {
    archivo, numero, urls,
    estado: resultado?.estado ?? 'duda',
    http: resultado?.http,
    lineas: [{ numero, texto }]
  };
}

function anotar(intento, linea, resultado = {}) {
  Object.assign(intento, resultado);
  intento.lineas.push(linea);
}

// Suma al intento lo que una línea posterior diga de él; false cuando ya no le pertenece
function completar(intento, linea) {
  const distancia = linea.numero - intento.numero;
  const resultado = clasificar(linea.texto);

  if (intento.estado === 'ok' && distancia <= 2 && SOAP_FAULT.test(linea.texto)) {
    anotar(intento, linea, { estado: 'fallo' });
  } else if (intento.estado === 'fallo' && !intento.http && distancia <= 2 && resultado?.http) {
    anotar(intento, linea, { http: resultado.http });
  } else if (intento.estado === 'duda') {
    if (resultado) anotar(intento, linea, { ...resultado, segunLinea: linea.numero });
    else return distancia < 10;
  } else if (CONTINUACION.test(linea.texto) && !(intento.estado === 'ok' && NOMBRE_ERROR.test(linea.texto))) {
    if (!PILA.test(linea.texto) || intento.lineas.length < 10) anotar(intento, linea);
  } else {
    return false;
  }
  return true;
}

function fechaDe(texto) {
  return texto.match(FECHA_HORA)?.[1] ?? '';
}

// Número comparable entre los distintos formatos de fecha
function orden(fecha) {
  const conMes = fecha.match(/^(\d\d)-(\w{3})-(\d{4}) (.+)/);
  if (conMes) {
    const [, dia, mes, anio, hora] = conMes;
    const numero = MESES.findIndex(m => new RegExp(m, 'i').test(mes)) + 1;
    return `${anio}${String(numero).padStart(2, '0')}${dia}${hora.replace(/\D/g, '')}`;
  }
  return fecha.replace(/^(\d\d)\/(\d\d)\/(\d{4})/, '$3$2$1').replace(/\D/g, '');
}

function periodo(casos) {
  const fechas = casos.map(c => c.fecha).filter(Boolean).sort((a, b) => orden(a).localeCompare(orden(b)));
  if (!fechas.length) return '';
  return fechas.length === 1 ? fechas[0] : `${fechas[0]} a ${fechas.at(-1)}`;
}

function duracionMs(texto) {
  const hallada = texto.replace(URL, ' ').replace(TIEMPO_CONFIGURADO, ' ').match(DURACION);
  if (!hallada) return 0;
  return Number(hallada[1]) * (hallada[2].toLowerCase() === 'ms' ? 1 : 1000);
}

function clasesQueLlaman(casos) {
  const clases = casos.flatMap(c => (c.lineas[0].texto.replace(URL, ' ').match(CLASE) || [])
    .filter(nombre => !/(?:Exception|Error)$/.test(nombre))
    .slice(0, 1));
  return [...new Set(clases)];
}

// Una excepción y su pila cuentan como un solo problema
function crearDetector(archivo) {
  let vistos = new Set();
  return ({ numero, texto }, fecha) => {
    if (!CONTINUACION.test(texto)) vistos = new Set();
    for (const [tipo, patron] of PROBLEMAS) {
      if (!vistos.has(tipo) && patron.test(texto)) {
        vistos.add(tipo);
        problemas.push({ tipo, archivo, numero, texto, fecha });
      }
    }
    return vistos.size > 0;
  };
}

// Errores que no se pueden atribuir a ninguna URL: se listan aparte para no perderlos
function crearRecolector(archivo) {
  let actual = null;
  return ({ numero, texto }, clasificado) => {
    if (actual && CONTINUACION.test(texto)) {
      if (!actual.error && NOMBRE_ERROR.test(texto)) actual.error = texto.trim();
      actual.clasificado ||= clasificado;
    } else if (LINEA_DE_ERROR.test(texto)) {
      actual = { archivo, numero, texto, clasificado };
      sueltos.push(actual);
    } else {
      actual = null;
    }
  };
}

async function analizar(archivo) {
  const recolectar = crearRecolector(archivo.name);
  const detectar = crearDetector(archivo.name);
  let abierto = null;
  let numero = 0;
  let fecha = '';

  for await (const texto of leerLineas(archivo)) {
    numero++;
    // Las líneas sin fecha, como las de una pila, heredan la anterior
    fecha = fechaDe(texto) || fecha;
    const clasificado = detectar({ numero, texto }, fecha);
    const urls = extraerUrls(texto);
    // Un stack trace suele repetir el host del intento que ya está abierto
    const repetida = abierto && CONTINUACION.test(texto)
      && urls.every(url => abierto.urls.some(otra => otra.includes(url)));

    if (urls.length && !repetida) {
      abierto = { ...crearIntento(archivo.name, numero, texto, urls), fecha };
      intentos.push(abierto);
    } else if (!abierto || !completar(abierto, { numero, texto })) {
      abierto = null;
      recolectar({ numero, texto }, clasificado);
    }
  }
}

function esInterna(url) {
  const host = url.replace(/^.*?:\/\//, '').split(/[/:;]/)[0].toLowerCase();
  return RED_INTERNA.test(host) || DOMINIOS_PROPIOS.some(d => host === d || host.endsWith(`.${d}`));
}

function agruparPorUrl() {
  const grupos = new Map();
  for (const intento of intentos) {
    for (const url of intento.urls) {
      if (!grupos.has(url)) {
        grupos.set(url, { url, interna: esInterna(url), total: 0, ok: 0, fallos: [], dudas: [], lentos: [] });
      }
      const grupo = grupos.get(url);
      grupo.total++;
      const tardanza = Math.max(...intento.lineas.map(l => duracionMs(l.texto)));
      if (tardanza >= UMBRAL_LENTO_MS) grupo.lentos.push(tardanza);
      if (intento.estado === 'fallo') grupo.fallos.push(intento);
      else if (intento.estado === 'duda') grupo.dudas.push(intento);
      else grupo.ok++;
    }
  }
  return [...grupos.values()];
}

function conFallos(grupos) {
  return grupos
    .filter(g => g.fallos.length)
    .sort((a, b) => b.fallos.length - a.fallos.length || b.total - a.total);
}

function sinResultado(grupos) {
  return grupos.filter(g => !g.fallos.length && g.dudas.length);
}

function agruparSueltos() {
  const grupos = new Map();
  for (const suelto of sueltos.filter(s => !s.clasificado)) {
    const texto = ocultar(suelto.error ?? suelto.texto);
    // Sin fecha ni números, para juntar las repeticiones del mismo error
    const clave = texto.replace(FECHA, '').replace(/\d+/g, '#');
    if (!grupos.has(clave)) grupos.set(clave, { texto, lugares: [] });
    grupos.get(clave).lugares.push(suelto);
  }
  return [...grupos.values()].sort((a, b) => b.lugares.length - a.lugares.length);
}

function donde(lugares) {
  const porArchivo = new Map();
  for (const { archivo, numero } of lugares) {
    if (!porArchivo.has(archivo)) porArchivo.set(archivo, []);
    porArchivo.get(archivo).push(numero);
  }
  return [...porArchivo].map(([archivo, numeros]) => `${archivo}: ${numeros.join(', ')}`).join(' · ');
}

function lentas(grupos) {
  return grupos.filter(g => g.lentos.length);
}

function textoLenta({ url, lentos }) {
  const maxima = (Math.max(...lentos) / 1000).toLocaleString('es-UY', { maximumFractionDigits: 1 });
  return `${ocultar(url)} → ${lentos.length} veces, hasta ${maxima} s`;
}

function agruparProblemas() {
  return PROBLEMAS
    .map(([tipo]) => ({ tipo, casos: problemas.filter(p => p.tipo === tipo) }))
    .filter(g => g.casos.length);
}

function textoProblema({ tipo, casos }) {
  const cuando = periodo(casos);
  return `${tipo}: ${casos.length}${cuando ? ` · ${cuando}` : ''} · ${donde(casos)} · Ejemplo: ${ocultar(casos.at(-1).texto.trim())}`;
}

function causa({ lineas, http }) {
  const texto = lineas.map(l => l.texto).join('\n');
  if (SOAP_FAULT.test(texto) || texto.includes('SOAPFaultException')) return 'SOAP Fault';
  if (http >= '400') return `HTTP ${http}`;
  // Suele venir envuelto en un error de SSL genérico
  if (texto.includes('CertificateExpiredException')) return CAUSAS.CertificateExpiredException;
  const error = texto.match(NOMBRE_ERROR)?.[0];
  return error ? CAUSAS[error] ?? error : 'Error informado en el log';
}

function ocultar(texto) {
  return SECRETOS.reduce((t, [patron, reemplazo]) => t.replace(patron, reemplazo), texto);
}

function crear(etiqueta, contenido, clase) {
  const elemento = document.createElement(etiqueta);
  // Siempre como texto: lo que viene del log nunca se interpreta como HTML
  if (contenido !== undefined) elemento.textContent = contenido;
  if (clase) elemento.className = clase;
  return elemento;
}

function marca(estado, texto = ESTADOS[estado]) {
  return crear('span', texto, `estado ${estado}`);
}

function tarjetas(datos) {
  const grilla = crear('div', undefined, 'tarjetas');
  for (const [titulo, valor, clase = ''] of datos) {
    const tarjeta = crear('div', titulo, `tarjeta ${clase}`);
    tarjeta.prepend(crear('b', valor.toLocaleString('es-UY')));
    grilla.append(tarjeta);
  }
  return grilla;
}

function detalleIntento(intento) {
  const origen = [
    intento.http && `HTTP ${intento.http}`,
    intento.segunLinea && `según línea ${intento.segunLinea}`
  ].filter(Boolean).join(' ');

  const bloque = crear('div', undefined, 'bloque');
  for (const { numero, texto } of intento.lineas) {
    const fila = crear('div', undefined, 'linea hit');
    fila.append(crear('b', numero), crear('span', ocultar(texto)));
    bloque.append(fila);
  }

  const caja = crear('div', undefined, 'intento');
  caja.append(marca(intento.estado), `${intento.archivo}, línea ${intento.numero} ${origen ? `(${origen})` : ''}`, bloque);
  return caja;
}

function ficha({ url, fallos, dudas, ok }) {
  const titulo = crear('summary');
  if (fallos.length) titulo.append(marca('fallo', `${fallos.length} ${fallos.length === 1 ? 'fallo' : 'fallos'}`));
  if (ok) titulo.append(marca('ok', `${ok} OK`));
  if (dudas.length) titulo.append(marca('duda', `${dudas.length} sin dato`));
  titulo.append(ocultar(url));

  const elemento = crear('details');
  elemento.append(titulo);
  if (fallos.length) {
    const clases = clasesQueLlaman(fallos);
    const datos = [periodo(fallos), clases.length && `Llamado desde ${clases.join(', ')}`].filter(Boolean);
    elemento.append(crear('p', datos.join(' · ')));
  }
  // Se arma al abrir para no crear miles de nodos de entrada
  elemento.addEventListener('toggle', () => {
    const casos = [...fallos, ...dudas];
    elemento.append(...casos.slice(0, 200).map(detalleIntento));
    if (casos.length > 200) elemento.append(crear('p', `Se muestran 200 de ${casos.length}.`));
  }, { once: true });
  return elemento;
}

function lista(lineas) {
  const elemento = crear('ul');
  elemento.append(...lineas.map(l => crear('li', l)));
  return elemento;
}

function fichaSuelto({ texto, lugares }) {
  const titulo = crear('summary');
  titulo.append(marca('fallo', `${lugares.length}`), texto);
  const elemento = crear('details');
  elemento.append(titulo, crear('p', `Líneas → ${donde(lugares)}`));
  return elemento;
}

function mostrar() {
  const grupos = agruparPorUrl();
  const fallidas = conFallos(grupos);
  const dudosas = sinResultado(grupos);
  const errores = agruparSueltos();
  const sumar = valor => grupos.reduce((total, g) => total + valor(g), 0);

  $('resumen').replaceChildren(tarjetas([
    ['Direcciones distintas', grupos.length],
    ['Intentos OK', sumar(g => g.ok), 'ok'],
    ['Fallidos', sumar(g => g.fallos.length), 'fallo'],
    ['Sin dato', sumar(g => g.dudas.length), 'duda'],
    ['Errores sin URL', errores.reduce((total, e) => total + e.lugares.length, 0), 'fallo'],
    ['Otros problemas', problemas.length, 'fallo']
  ]));

  const salida = $('resultados');
  salida.replaceChildren();
  for (const [titulo, interna] of [['Servicios externos', false], ['Servicios internos', true]]) {
    const lista = fallidas.filter(g => g.interna === interna);
    if (lista.length) salida.append(crear('h2', `${titulo} (${lista.length})`), ...lista.map(ficha));
  }
  if (!fallidas.length) {
    salida.append(crear('p', grupos.length ? 'No se detectaron fallos.' : 'No se encontraron URLs ni direcciones.'));
  }
  if (dudosas.length) salida.append(crear('h2', `Sin resultado en el log (${dudosas.length})`), ...dudosas.map(ficha));
  if (lentas(grupos).length) salida.append(crear('h2', 'Respuestas lentas'), lista(lentas(grupos).map(textoLenta)));
  if (problemas.length) salida.append(crear('h2', 'Otros problemas'), lista(agruparProblemas().map(textoProblema)));
  if (errores.length) salida.append(crear('h2', 'Errores sin URL asociada'), ...errores.map(fichaSuelto));
  $('resumen').hidden = salida.hidden = false;
}

function tablaResumen(fallidas) {
  const tabla = crear('table');
  const cabecera = tabla.createTHead().insertRow();
  cabecera.append(...['URL', 'Tipo', 'Fallos / intentos', 'Causa', 'Último fallo'].map(t => crear('th', t)));

  const cuerpo = tabla.createTBody();
  fallidas.forEach(({ url, interna, total, fallos }, i) => {
    const celdas = [
      `${i + 1}. ${ocultar(url)}`,
      interna ? 'Interno' : 'Externo',
      `${fallos.length} / ${total}`,
      [...new Set(fallos.map(causa))].join(', '),
      periodo(fallos).split(' a ').at(-1)
    ];
    cuerpo.insertRow().append(...celdas.map(c => crear('td', c)));
  });
  return tabla;
}

function casoInforme({ url, fallos }, i) {
  const ultimo = fallos.at(-1);
  const extracto = ultimo.lineas
    .filter(l => !PILA.test(l.texto))
    .slice(0, 12)
    .map(l => ocultar(l.texto))
    .join('\n');

  const caso = crear('div', undefined, 'caso');
  const clases = clasesQueLlaman(fallos);
  caso.append(
    crear('h3', `${i + 1}. ${ocultar(url)}`),
    crear('p', `Líneas con fallo → ${donde(fallos)}`),
    crear('p', `Período: ${periodo(fallos) || 'sin fecha en el log'}`),
    crear('p', `Llamado desde: ${clases.join(', ') || 'no figura'}`),
    crear('p', `Último fallo: ${ultimo.archivo}, línea ${ultimo.numero}`),
    crear('pre', extracto)
  );
  return caso;
}

function seccion(titulo, lineas) {
  return [crear('h2', titulo), lista(lineas)];
}

function armarInforme() {
  const grupos = agruparPorUrl();
  const fallidas = conFallos(grupos);
  const dudosas = sinResultado(grupos);
  const errores = agruparSueltos();

  const informe = $('informe');
  informe.replaceChildren(
    crear('h1', 'Informe de URLs con fallos'),
    crear('p', 'CONFIDENCIAL: contiene direcciones y datos de infraestructura.', 'reserva'),
    crear('p', `Generado el ${new Date().toLocaleString('es-UY')}`),
    crear('p', `Archivos analizados: ${archivos.map(a => a.name).join(', ')}`)
  );
  if (fallidas.length) {
    informe.append(
      crear('h2', `Resumen: ${fallidas.length} URLs con fallos`),
      tablaResumen(fallidas),
      crear('h2', 'Detalle'),
      ...fallidas.map(casoInforme)
    );
  } else {
    informe.append(crear('p', 'No se detectaron fallos.'));
  }
  if (dudosas.length) {
    informe.append(...seccion('URLs sin resultado en el log (revisar)',
      dudosas.map(g => `${ocultar(g.url)} → ${donde(g.dudas)}`)));
  }
  if (lentas(grupos).length) {
    informe.append(...seccion(`Respuestas lentas (desde ${UMBRAL_LENTO_MS / 1000} s)`, lentas(grupos).map(textoLenta)));
  }
  if (problemas.length) {
    informe.append(...seccion('Otros problemas detectados', agruparProblemas().map(textoProblema)));
  }
  if (errores.length) {
    informe.append(...seccion('Errores sin URL asociada',
      errores.map(e => `${e.lugares.length} × ${e.texto} → ${donde(e.lugares)}`)));
  }
  informe.append(crear('p', 'El estado se deduce del texto del log.', 'nota'));
}

function elegirArchivos(lista) {
  const comprimidos = [...lista].filter(a => /\.(?:gz|zip|7z|rar)$/i.test(a.name));
  if (comprimidos.length) alert(`Descomprimí antes: ${comprimidos.map(a => a.name).join(', ')}`);
  archivos = [...lista].filter(a => !comprimidos.includes(a));
  $('etiqueta').textContent = archivos.length
    ? archivos.map(a => `${a.name} (${(a.size / 1048576).toFixed(1)} MB)`).join(', ')
    : 'Arrastrá acá los logs, o hacé clic para elegirlos';
  // Evita informar resultados de archivos anteriores
  $('informar').disabled = true;
  $('resumen').hidden = $('resultados').hidden = true;
}

async function buscar() {
  if (!archivos.length) {
    alert('Elegí al menos un archivo.');
    return;
  }
  $('urls').disabled = $('informar').disabled = true;
  intentos = [];
  sueltos = [];
  problemas = [];

  for (const [i, archivo] of archivos.entries()) {
    $('urls').textContent = `Analizando ${i + 1}/${archivos.length}…`;
    await analizar(archivo);
  }

  mostrar();
  armarInforme();
  $('urls').textContent = 'Buscar URLs';
  $('urls').disabled = $('informar').disabled = false;
}

// El navegador usa el título como nombre sugerido del PDF
function imprimirInforme() {
  const titulo = document.title;
  document.title = `informe-urls-fallidas-${new Date().toLocaleDateString('sv-SE')}`;
  window.print();
  document.title = titulo;
}

$('archivos').onchange = e => elegirArchivos(e.target.files);
$('zona').ondragover = e => { e.preventDefault(); $('zona').classList.add('encima'); };
$('zona').ondragleave = () => $('zona').classList.remove('encima');
$('zona').ondrop = e => {
  e.preventDefault();
  $('zona').classList.remove('encima');
  elegirArchivos(e.dataTransfer.files);
};
$('urls').onclick = buscar;
$('informar').onclick = imprimirInforme;
