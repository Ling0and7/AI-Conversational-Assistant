const WebSocket = require('ws')
const express = require('express')
const multer = require('multer')
const path = require('path')
const os = require('os')
const axios = require('axios')
const fs = require('fs')

// ======================
// 🌐 HTTP服务
// ======================
const app = express()

// ======================
// 📡 获取局域网IP
// ======================
function getLocalIP() {
  const interfaces = os.networkInterfaces()

  for (let name in interfaces) {
    for (let item of interfaces[name]) {
      if (item.family === 'IPv4' && !item.internal) {
        return item.address
      }
    }
  }
  return '127.0.0.1'
}

const IP = getLocalIP()

console.log('==============================')
console.log('🚀 服务启动中...')
console.log(`📡 HTTP: http://${IP}:8080`)
console.log(`🔌 WS:   ws://${IP}:8081`)
console.log('==============================')

// ======================
// 📁 uploads目录
// ======================
const uploadDir = path.join(__dirname, 'uploads')

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir)
}

// ======================
// 📁 静态文件访问
// ======================
app.use('/file', express.static(uploadDir))

// ======================
// 📦 文件上传配置
// ======================
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadDir)
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname)
      const name = Date.now() + '_' + Math.random().toString(16).slice(2) + ext
      cb(null, name)
    }
  }),
  limits: {
    fileSize: 20 * 1024 * 1024
  }
})

// ======================
// 📤 上传接口
// ======================
app.post('/upload', upload.single('file'), (req, res) => {

  console.log('📥 upload请求进入')

  res.setHeader('Content-Type', 'application/json')

  if (!req.file) {
    console.log('❌ 没收到文件')
    return res.status(400).json({
      success: false,
      msg: 'no file'
    })
  }

  const url = `http://${IP}:8080/file/${req.file.filename}`

  console.log('📦 文件名:', req.file.originalname)
  console.log('📤 URL:', url)

  return res.json({
    success: true,
    url,
    fileName: req.file.originalname,
    size: req.file.size
  })
})

// ======================
// 🌐 启动HTTP
// ======================
app.listen(8080, () => {
  console.log('HTTP服务启动成功：http://' + IP + ':8080')
})

// ======================
// 🔌 WebSocket服务（8081）
// ======================
const wss = new WebSocket.Server({ port: 8081 })

let clients = []

console.log('WebSocket启动成功 ws://' + IP + ':8081')

wss.on('connection', (ws) => {

  console.log('🟢 客户端已连接')

  clients.push(ws)

  // 系统消息
  ws.send(JSON.stringify({
    type: 'system',
    content: '连接服务器成功',
    time: new Date().toLocaleTimeString()
  }))

// 收消息
ws.on('message', async (msg) => {

  try {

    const data = JSON.parse(msg.toString())

    console.log('📩 收到消息：', data)

    // =========================
    // 🤖 AI聊天模式
    // =========================
    if (data.aiMode === true) {

      try {

        // AI思考中提示
        ws.send(JSON.stringify({
          type: 'system',
          content: 'AI正在思考...',
          time: new Date().toLocaleTimeString()
        }))

        // 调用 Ollama
        const result = await axios.post(
          'http://127.0.0.1:11434/api/generate',
          {
            model: 'qwen2.5:14b',
            prompt: data.content,
            stream: false
          }
        )

        // AI回复
        ws.send(JSON.stringify({

          type: 'left',

          content: result.data.response,

          msgType: 'text',

          time: new Date().toLocaleTimeString()

        }))

      } catch (err) {

        console.log('❌ AI调用失败', err.message)

        ws.send(JSON.stringify({

          type: 'system',

          content: 'AI服务异常',

          time: new Date().toLocaleTimeString()

        }))

      }

      return

    }

    // =========================
    // 👥 普通聊天室模式
    // =========================

    const packet = {
      ...data,
      serverTime: new Date().toLocaleTimeString()
    }

    clients.forEach(client => {

      if (client.readyState === WebSocket.OPEN) {

        client.send(JSON.stringify(packet))

      }

    })

  } catch (e) {

    console.log('❌ 消息解析失败')

  }

})

  ws.on('close', () => {
    console.log('🔴 客户端断开')
    clients = clients.filter(c => c !== ws)
  })

})