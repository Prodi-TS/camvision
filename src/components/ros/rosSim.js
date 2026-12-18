// Terminal ROS 2 TIRUAN (meniru ROS 2 Jazzy di Ubuntu 24.04). Tidak ada ROS sungguhan.
// Semua output dibangkitkan dari "graf" di bawah, supaya tiap tiket cukup mengubah datanya.
//
// Menambah perintah: tambahkan cabang di `run()` dan nama perintahnya di `TREE` (untuk Tab).

// ---------- Skenario dasar: robot AMR dengan webcam USB ----------
export const BASE_CAMERA = {
  devices: ['/dev/video0', '/dev/video1'], // webcam UVC biasanya membuat 2 perangkat
  cameraRunning: true,
  width: 1920,
  height: 1080,
  fps: 30,
  encoding: 'rgb8',
}

const T = {
  image: 'sensor_msgs/msg/Image',
  info: 'sensor_msgs/msg/CameraInfo',
  twist: 'geometry_msgs/msg/Twist',
  odom: 'nav_msgs/msg/Odometry',
  scan: 'sensor_msgs/msg/LaserScan',
  tf: 'tf2_msgs/msg/TFMessage',
  str: 'std_msgs/msg/String',
  log: 'rcl_interfaces/msg/Log',
  pe: 'rcl_interfaces/msg/ParameterEvent',
}

// Graf ROS dari skenario.
export function buildGraph(sc) {
  const s = { ...BASE_CAMERA, ...(sc || {}) }
  const nodes = {
    '/amr_controller': { pub: { '/odom': T.odom, '/tf': T.tf }, sub: { '/cmd_vel': T.twist } },
    '/lidar_driver': { pub: { '/scan': T.scan }, sub: {} },
    '/robot_state_publisher': { pub: { '/robot_description': T.str, '/tf_static': T.tf }, sub: {} },
    '/color_detector': { pub: {}, sub: { '/image_raw': T.image } },
  }
  if (s.cameraRunning) nodes['/usb_cam'] = { pub: { '/image_raw': T.image, '/camera_info': T.info }, sub: {} }
  Object.values(nodes).forEach((n) => {
    n.pub['/rosout'] = T.log
    n.pub['/parameter_events'] = T.pe
    n.sub['/parameter_events'] = T.pe
  })
  const topics = {}
  const add = (name, type) => (topics[name] = topics[name] || { type, pubs: [], subs: [] })
  Object.entries(nodes).forEach(([nn, n]) => {
    Object.entries(n.pub).forEach(([t, ty]) => add(t, ty).pubs.push(nn))
    Object.entries(n.sub).forEach(([t, ty]) => add(t, ty).subs.push(nn))
  })
  const rates = { '/odom': 20, '/tf': 20, '/scan': 10 }
  if (s.cameraRunning) { rates['/image_raw'] = s.fps; rates['/camera_info'] = s.fps }
  return { s, nodes, topics, rates }
}

// ---------- Definisi message (ringkas, mengikuti teks asli) ----------
const IFACES = {
  'sensor_msgs/msg/Image': `# This message contains an uncompressed image
# (0, 0) is at top-left corner of image

std_msgs/Header header # Header timestamp should be acquisition time of image
	builtin_interfaces/Time stamp
		int32 sec
		uint32 nanosec
	string frame_id
                             # Header frame_id should be optical frame of camera

uint32 height                # image height, that is, number of rows
uint32 width                 # image width, that is, number of columns

string encoding       # Encoding of pixels -- channel meaning, ordering, size
                      # taken from the list of strings in include/sensor_msgs/image_encodings.hpp

uint8 is_bigendian    # is this data bigendian?
uint32 step           # Full row length in bytes
uint8[] data          # actual matrix data, size is (step * rows)`,
  'sensor_msgs/msg/CameraInfo': `# This message defines meta information for a camera.

std_msgs/Header header
	builtin_interfaces/Time stamp
		int32 sec
		uint32 nanosec
	string frame_id

uint32 height
uint32 width

string distortion_model
float64[] d
float64[9]  k # 3x3 row-major matrix
float64[9]  r # 3x3 row-major matrix
float64[12] p # 3x4 row-major matrix

uint32 binning_x
uint32 binning_y
sensor_msgs/RegionOfInterest roi`,
  'geometry_msgs/msg/Twist': `# This expresses velocity in free space broken into its linear and angular parts.

Vector3  linear
	float64 x
	float64 y
	float64 z
Vector3  angular
	float64 x
	float64 y
	float64 z`,
  'std_msgs/msg/String': `# This was originally provided as an example message.

string data`,
}

// ---------- Pohon perintah untuk Tab ----------
export const TREE = {
  ros2: { node: ['list', 'info'], topic: ['list', 'info', 'echo', 'hz', 'type'], interface: ['show', 'list'] },
  linux: ['ls', 'clear', 'help', 'pwd', 'cd', 'whoami', 'echo', 'history'],
}

const ROS2_USAGE = `usage: ros2 [-h] [--use-python-default-buffering]
            Call \`ros2 <command> -h\` for more detailed usage. ...

ros2 is an extensible command-line tool for ROS 2.

Commands:
  interface  Show information about ROS interfaces
  node       Various node related sub-commands
  topic      Various topic related sub-commands
  ...

  Call \`ros2 <command> -h\` for more detailed usage.`

const HELP = `Perintah yang bisa dicoba di terminal latihan ini:

  ls /dev/video*                         cek kamera terbaca komputer
  ros2 node list                         daftar node (program) yang berjalan
  ros2 node info <node>                  isi satu node
  ros2 topic list                        daftar topic (saluran data)
  ros2 topic list -t                     daftar topic beserta tipe message
  ros2 topic info <topic>                tipe, pengirim, dan penerima topic
  ros2 topic hz <topic>                  frekuensi topic (FPS untuk kamera)
  ros2 topic echo <topic> --once         isi satu message
  ros2 topic echo <topic> --once --field width
  ros2 interface show <tipe>             bentuk/isi sebuah message
  clear, history, pwd, whoami

Tips: tekan Tab untuk melengkapi, panah atas untuk mengulang, Ctrl+C (atau tombol Stop) untuk berhenti.`

const tip = (t) => ({ text: `Petunjuk: ${t}`, cls: 'hint' })

// Pecah baris perintah, dengan tanda kutip sederhana.
export function splitLine(line) {
  const out = []
  let cur = '', q = null
  for (const ch of line.trim()) {
    if (q) { if (ch === q) q = null; else cur += ch }
    else if (ch === '"' || ch === "'") q = ch
    else if (/\s/.test(ch)) { if (cur) { out.push(cur); cur = '' } }
    else cur += ch
  }
  if (cur) out.push(cur)
  return out
}

// Pembangkit angka acak tetap (supaya output stabil di pengujian).
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 } }

function imageMsg(g, n, opt) {
  const { width, height, encoding } = g.s
  const step = width * 3
  const stamp = 1766050000 + n
  if (opt.field) {
    const map = { width, height, encoding, step, is_bigendian: 0, 'header.frame_id': 'camera' }
    if (!(opt.field in map)) return null
    return `${map[opt.field]}\n---`
  }
  const data = opt.noArr ? `data: '<sequence type: uint8, length: ${step * height}>'` : 'data:\n- 142\n- 138\n- 131\n- \'...\''
  return `header:
  stamp:
    sec: ${stamp}
    nanosec: ${(123456789 + n * 33333333) % 1000000000}
  frame_id: camera
height: ${height}
width: ${width}
encoding: ${encoding}
is_bigendian: 0
step: ${step}
${data}
---`
}

// Jalankan satu baris. io: { print(text, cls), stream(tickFn, ms) } -> hasil { ok, argv }
export function run(line, graph, io) {
  const argv = splitLine(line)
  const res = (ok) => ({ ok, argv })
  if (argv.length === 0) return res(false)
  const [cmd, ...a] = argv
  const g = graph

  if (cmd === 'help') { io.print(HELP); return res(true) }
  if (cmd === 'whoami') { io.print('siswa'); return res(true) }
  if (cmd === 'pwd') { io.print('/home/siswa'); return res(true) }
  if (cmd === 'cd') return res(true)
  if (cmd === 'echo') { io.print(a.join(' ')); return res(true) }
  if (cmd === 'ls') {
    const p = a.filter((x) => !x.startsWith('-'))[0] || ''
    if (p === '' || p === '~' || p === '.') { io.print('Desktop  Documents  Downloads  ros2_ws'); return res(true) }
    if (/^\/dev\/video\*?$/.test(p) || p === '/dev/video*') {
      if (g.s.devices.length === 0) {
        io.print("ls: cannot access '/dev/video*': No such file or directory", 'err')
        io.print(tip('tidak ada perangkat video. Kamera belum terbaca komputer: periksa kabel dan port USB.').text, 'hint')
        return res(true)
      }
      io.print(g.s.devices.join('  '))
      return res(true)
    }
    if (p === '/dev' || p === '/dev/') { io.print(['bus', 'cpu', 'null', 'random', 'shm', 'tty', 'ttyUSB0', 'urandom', ...g.s.devices.map((d) => d.slice(5))].join('  ')); return res(true) }
    io.print(`ls: cannot access '${p}': No such file or directory`, 'err')
    return res(false)
  }
  if (cmd !== 'ros2') {
    io.print(`bash: ${cmd}: command not found`, 'err')
    if (/^ros/i.test(cmd)) io.print(tip('perintah ROS 2 diawali "ros2", misalnya: ros2 topic list').text, 'hint')
    else io.print(tip('ketik help untuk melihat perintah yang bisa dicoba.').text, 'hint')
    return res(false)
  }

  const [sub, verb, ...rest] = a
  if (!sub || sub === '-h' || sub === '--help') { io.print(ROS2_USAGE); return res(!sub ? false : true) }
  if (!['node', 'topic', 'interface'].includes(sub)) {
    io.print(`usage: ros2 [-h] [--use-python-default-buffering] Call \`ros2 <command> -h\` for more detailed usage. ...\nros2: error: argument Call \`ros2 <command> -h\` for more detailed usage.: invalid choice: '${sub}' (choose from 'action', 'bag', 'component', 'daemon', 'doctor', 'interface', 'launch', 'lifecycle', 'multicast', 'node', 'param', 'pkg', 'run', 'security', 'service', 'topic', 'wtf')`, 'err')
    io.print(tip('di latihan ini pakai: ros2 node, ros2 topic, atau ros2 interface.').text, 'hint')
    return res(false)
  }
  const verbs = TREE.ros2[sub]
  if (!verb || !verbs.includes(verb)) {
    io.print(`usage: ros2 ${sub} [-h] Call \`ros2 ${sub} <command> -h\` for more detailed usage. ...\nros2 ${sub}: error: argument Call \`ros2 ${sub} <command> -h\` for more detailed usage.: invalid choice: '${verb || ''}' (choose from ${verbs.map((v) => `'${v}'`).join(', ')})`, 'err')
    io.print(tip(`lanjutkan dengan salah satu: ${verbs.join(', ')}. Contoh: ros2 ${sub} list`).text, 'hint')
    return res(false)
  }
  const flags = rest.filter((x) => x.startsWith('-'))
  const args = rest.filter((x, i) => !x.startsWith('-') && !(rest[i - 1] === '--field'))
  const fieldIdx = rest.indexOf('--field')
  const field = fieldIdx >= 0 ? rest[fieldIdx + 1] : null

  // ---- node ----
  if (sub === 'node') {
    if (verb === 'list') { io.print(Object.keys(g.nodes).sort().join('\n')); return res(true) }
    const name = args[0]
    if (!name) { io.print('usage: ros2 node info [-h] [--spin-time SPIN_TIME] [-s] [--no-daemon] [--include-hidden] node_name\nros2 node info: error: the following arguments are required: node_name', 'err'); io.print(tip('tulis nama node, misalnya: ros2 node info /usb_cam').text, 'hint'); return res(false) }
    const n = g.nodes[name]
    if (!n) { io.print(`Unable to find node '${name}'`, 'err'); io.print(tip('lihat nama node yang ada dengan: ros2 node list (nama node diawali garis miring /).').text, 'hint'); return res(false) }
    const fmt = (o) => Object.entries(o).sort().map(([t, ty]) => `    ${t}: ${ty}`).join('\n')
    io.print(`${name}\n  Subscribers:\n${fmt(n.sub)}\n  Publishers:\n${fmt(n.pub)}\n  Service Servers:\n\n  Service Clients:\n\n  Action Servers:\n\n  Action Clients:\n`)
    return res(true)
  }

  // ---- interface ----
  if (sub === 'interface') {
    if (verb === 'list') { io.print(`Messages:\n    ${Object.keys(IFACES).concat([T.odom, T.scan, T.tf, T.log, T.pe]).sort().join('\n    ')}\n    ...`); return res(true) }
    const ty = args[0]
    if (!ty) { io.print('ros2 interface show: error: the following arguments are required: type', 'err'); io.print(tip('contoh: ros2 interface show sensor_msgs/msg/Image').text, 'hint'); return res(false) }
    if (!IFACES[ty]) {
      io.print(`Could not find the interface '${ty}'`, 'err')
      io.print(tip('tipe message ditulis lengkap: paket/msg/Nama. Lihat tipenya dengan: ros2 topic list -t').text, 'hint')
      return res(false)
    }
    io.print(IFACES[ty])
    return res(true)
  }

  // ---- topic ----
  if (verb === 'list') {
    const names = Object.keys(g.topics).sort()
    io.print(flags.includes('-t') ? names.map((t) => `${t} [${g.topics[t].type}]`).join('\n') : names.join('\n'))
    return res(true)
  }
  const tname = args[0]
  if (!tname) {
    io.print(`ros2 topic ${verb}: error: the following arguments are required: topic_name`, 'err')
    io.print(tip(`tulis nama topic, misalnya: ros2 topic ${verb} /image_raw`).text, 'hint')
    return res(false)
  }
  const tp = g.topics[tname]
  const unknownHint = () => io.print(tip('lihat nama topic yang ada dengan: ros2 topic list').text, 'hint')
  if (verb === 'type') {
    if (!tp) { io.print(`Unknown topic '${tname}'`, 'err'); unknownHint(); return res(false) }
    io.print(tp.type); return res(true)
  }
  if (verb === 'info') {
    if (!tp) { io.print(`Unknown topic '${tname}'`, 'err'); unknownHint(); return res(false) }
    io.print(`Type: ${tp.type}\nPublisher count: ${tp.pubs.length}\nSubscription count: ${tp.subs.length}`)
    return res(true)
  }
  const rate = g.rates[tname]
  if (verb === 'hz') {
    if (!tp || !rate) {
      io.print(`WARNING: topic [${tname}] does not appear to be published yet`, 'warn')
      if (!tp) unknownHint()
      else io.print(tip(`topic ${tname} ada, tapi tidak ada pengirimnya (publisher). Cek dengan: ros2 topic info ${tname}`).text, 'hint')
      io.stream(() => null, 1000) // menunggu terus, seperti aslinya, sampai Ctrl+C
      return res(true)
    }
    const r = rng(rate * 7 + tname.length)
    let n = 0
    io.stream(() => {
      n++
      const avg = rate * (1 - 0.004 * r()) - 0.01
      const per = 1 / rate
      return `average rate: ${avg.toFixed(3)}\n\tmin: ${(per * 0.94).toFixed(3)}s max: ${(per * 1.07).toFixed(3)}s std dev: ${(per * 0.02 * (1 + r())).toFixed(5)}s window: ${Math.round(rate * n) + 1}`
    }, 1000)
    return res(true)
  }
  if (verb === 'echo') {
    if (!tp || !rate) {
      io.print(`WARNING: topic [${tname}] does not appear to be published yet`, 'warn')
      if (!tp) { io.print('Could not determine the type for the passed topic', 'err'); unknownHint(); return res(false) }
      io.print(tip(`topic ${tname} tidak punya pengirim (publisher). Cek dengan: ros2 topic info ${tname}`).text, 'hint')
      io.stream(() => null, 1000)
      return res(true)
    }
    const once = flags.includes('--once')
    const noArr = flags.includes('--no-arr')
    let n = 0
    const msg = () => {
      n++
      if (tp.type === T.image) return imageMsg(g, n, { field, noArr })
      if (tp.type === T.info) return field === 'width' ? `${g.s.width}\n---` : field === 'height' ? `${g.s.height}\n---` : `header:\n  frame_id: camera\nheight: ${g.s.height}\nwidth: ${g.s.width}\ndistortion_model: plumb_bob\n...\n---`
      return `(data ${tname} #${n})\n---`
    }
    const first = msg()
    if (first == null) {
      io.print(`Invalid field '${field}': 'Image' object has no attribute '${field}'`, 'err')
      io.print(tip('field yang ada: width, height, encoding, step. Lihat dengan: ros2 interface show sensor_msgs/msg/Image').text, 'hint')
      return res(false)
    }
    io.print(first)
    if (!once) io.stream(msg, Math.max(250, 1000 / Math.min(rate, 4)))
    return res(true)
  }
  return res(false)
}

// ---------- Tab completion ----------
export function complete(line, graph) {
  const endsSpace = /\s$/.test(line)
  const parts = splitLine(line)
  const cur = endsSpace ? '' : parts.pop() || ''
  const prev = parts
  let cands = []
  if (prev.length === 0) cands = ['ros2', ...TREE.linux]
  else if (prev[0] === 'ros2' && prev.length === 1) cands = Object.keys(TREE.ros2)
  else if (prev[0] === 'ros2' && prev.length === 2) cands = TREE.ros2[prev[1]] || []
  else if (prev[0] === 'ros2' && prev[1] === 'node' && prev[2] === 'info') cands = Object.keys(graph.nodes)
  else if (prev[0] === 'ros2' && prev[1] === 'topic' && ['info', 'echo', 'hz', 'type'].includes(prev[2])) {
    cands = prev.length === 3 ? Object.keys(graph.topics) : ['--once', '--field', '--no-arr', 'width', 'height', 'encoding']
  } else if (prev[0] === 'ros2' && prev[1] === 'interface' && prev[2] === 'show') cands = Object.keys(IFACES)
  else if (prev[0] === 'ls') cands = ['/dev/video*', '/dev/']
  const matches = cands.filter((c) => c.startsWith(cur)).sort()
  if (matches.length === 0) return { line, options: [] }
  if (matches.length === 1) return { line: [...prev, matches[0]].join(' ') + ' ', options: [] }
  // awalan bersama
  let pre = matches[0]
  for (const m of matches) while (!m.startsWith(pre)) pre = pre.slice(0, -1)
  return { line: [...prev, pre].join(' ') + (pre === cur ? '' : ''), options: pre === cur ? matches : [] }
}
