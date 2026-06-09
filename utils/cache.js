const KEY = 'chatMessages'

// 保存消息
const saveMessages = (messages) => {

  // 最多保存30条
  if (messages.length > 30) {

    messages = messages.slice(messages.length - 30)

  }

  wx.setStorageSync(KEY, messages)

}

// 获取消息
const getMessages = () => {

  return wx.getStorageSync(KEY) || []

}

// 清除消息
const clearMessages = () => {

  wx.removeStorageSync(KEY)

}

// 获取缓存大小
const getStorageSize = () => {

  let info = wx.getStorageInfoSync()

  return info.currentSize

}

module.exports = {

  saveMessages,

  getMessages,

  clearMessages,

  getStorageSize

}