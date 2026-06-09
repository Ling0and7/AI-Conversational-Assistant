const config = require('./config')
let socketOpen = false
let socketTask = null

const connectSocket = () => {

  if (socketOpen) return   // ⭐ 防重复连接

  socketTask = wx.connectSocket({
    url: config.WS_URL
  })

  socketTask.onOpen(() => {
    socketOpen = true
    console.log('WebSocket连接成功')
  })

  socketTask.onClose(() => {
    socketOpen = false
    console.log('WebSocket连接关闭')
  })

}

// 发送消息
const sendSocketMessage = (data) => {

  if (!socketOpen) {
    wx.showToast({
      title: '未连接服务器',
      icon: 'none'
    })
    return
  }

  wx.sendSocketMessage({
    data: JSON.stringify(data)
  })
}

// 👉 新增：提供连接状态
const isConnected = () => {
  return socketOpen
}

module.exports = {
  connectSocket,
  sendSocketMessage,
  isConnected
}