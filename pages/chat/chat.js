const socket = require('../../utils/websocket')
const cache = require('../../utils/cache')
const config = require('../../utils/config')

Page({

  data: {

    inputValue: '',
  
    messages: [],
  
    scrollId: '',
  
    aiMode: false
  
  },
  onLoad() {

    // =========================
    // 加载缓存
    // =========================
    let history = cache.getMessages()

    this.setData({

      messages: history,
    
      aiMode: wx.getStorageSync('aiMode') || false
    
    })

    // =========================
    // 自动登录
    // =========================
    wx.checkSession({

      success: () => {

        this.addSystemMessage('登录状态有效')

      },

      fail: () => {

        wx.login({

          success: (res) => {

            wx.setStorageSync('loginInfo', {
              code: res.code,
              time: Date.now()
            })

            this.addSystemMessage('重新登录成功')

          }

        })

      }

    })

    // =========================
    // 获取设备信息
    // =========================
    wx.getSystemInfo({

      success: (res) => {

        this.addSystemMessage(
          `设备：${res.model}`
        )

        this.addSystemMessage(
          `系统：${res.system}`
        )

      }

    })

    // =========================
    // 获取网络状态
    // =========================
    wx.getNetworkType({

      success: (res) => {

        this.addSystemMessage(
          `当前网络：${res.networkType}`
        )

      }

    })

    // =========================
    // 网络变化监听
    // =========================
    wx.onNetworkStatusChange((res) => {

      let text = ''

      if (!res.isConnected) {

        text = '当前无网络连接'

      } else {

        text = `网络切换为：${res.networkType}`

      }

      this.addSystemMessage(text)

    })

    // =========================
    // 截屏监听
    // =========================
    wx.onUserCaptureScreen(() => {

      wx.showToast({
        title: '检测到截屏',
        icon: 'none'
      })

      this.addSystemMessage('用户进行了截屏')

    })

    // =========================
    // WebSocket连接
    // =========================
    socket.connectSocket()

    // =========================
    // 接收消息
    // =========================
    wx.onSocketMessage((res) => {

      let msg = {}

      try {

        msg = JSON.parse(res.data)

      } catch (e) {

        return

      }

      let arr = this.data.messages

      // 系统消息
      if (msg.type === 'system') {

        arr.push({
          type: 'left',
          content: msg.content,
          msgType: 'text',
          time: this.getTime()
        })

      }

      // 用户消息
      else {

        const phoneReg = /^1[3-9]\d{9}$/

        arr.push({
          type: 'left',
          content: msg.content,
          msgType: msg.msgType || 'text',
          isPhone: phoneReg.test(msg.content),
          fileName: msg.fileName || '',
          name: msg.name || '',
          latitude: msg.latitude,
          longitude: msg.longitude,
          time: msg.time
        })

      }

      cache.saveMessages(arr)

      this.setData({
        messages: arr,
        scrollId: 'msg' + (arr.length - 1)
      })

    })

  },

  // =========================
  // 添加系统消息
  // =========================
  addSystemMessage(text) {

    let arr = this.data.messages

    arr.push({
      type: 'left',
      content: text,
      msgType: 'text',
      time: this.getTime()
    })

    this.setData({
      messages: arr,
      scrollId: 'msg' + (arr.length - 1)
    })

  },

  // =========================
  // 输入监听
  // =========================
  onInput(e) {

    this.setData({
      inputValue: e.detail.value
    })

  },

  // =========================
  // 获取时间
  // =========================
  getTime() {

    let d = new Date()

    let h = d.getHours()

    let m = d.getMinutes()

    return h + ':' + (m < 10 ? '0' + m : m)

  },

  // =========================
  // 发送文本消息
  // =========================
  sendMessage() {

    let text = this.data.inputValue.trim()
  
    if (!text) return
  
    wx.vibrateShort()
  
    let arr = this.data.messages
  

    // 手机号检测
    const phoneReg = /^1[3-9]\d{9}$/
    // 本地显示自己的消息
    arr.push({
      type: 'right',
      content: text,
      msgType: 'text',
     isPhone: phoneReg.test(text),
      time: this.getTime()
    })
  
    cache.saveMessages(arr)
  
    this.setData({
  
      messages: arr,
  
      inputValue: '',
  
      scrollId: 'msg' + (arr.length - 1)
  
    })
  
    // =========================
    // 🤖 AI模式判断
    // =========================
  
    const aiMode = wx.getStorageSync('aiMode') || false
  
    socket.sendSocketMessage({
  
      type: 'user',
  
      content: text,
  
      msgType: 'text',
  
      aiMode: aiMode,
  
      time: this.getTime()
  
    })
  
  },

  // =========================
  // 图片上传
  // =========================
  chooseImage() {

    wx.chooseMedia({

      count: 1,
      mediaType: ['image'],

      success: (res) => {

        let path = res.tempFiles[0].tempFilePath

        wx.showLoading({
          title: '上传中'
        })

        wx.uploadFile({

          url: config.BASE_URL + '/upload',

          filePath: path,

          name: 'file',

          success: (uploadRes) => {

            let data = JSON.parse(uploadRes.data)

            let arr = this.data.messages

            arr.push({
              type: 'right',
              content: data.url,
              msgType: 'image',
              time: this.getTime()
            })

            cache.saveMessages(arr)

            this.setData({
              messages: arr,
              scrollId: 'msg' + (arr.length - 1)
            })

            socket.sendSocketMessage({
              type: 'user',
              content: data.url,
              msgType: 'image',
              time: this.getTime()
            })

            wx.hideLoading()

          }

        })

      }

    })

  },

  // =========================
  // 文件上传
  // =========================
  chooseFile() {

    wx.chooseMessageFile({

      count: 1,
      type: 'file',

      success: (res) => {

        let file = res.tempFiles[0]

        wx.showLoading({
          title: '上传中'
        })

        wx.uploadFile({

          url: config.BASE_URL + '/upload',

          filePath: file.path,

          name: 'file',

          success: (uploadRes) => {

            let data = JSON.parse(uploadRes.data)

            let arr = this.data.messages

            arr.push({
              type: 'right',
              content: data.url,
              msgType: 'file',
              fileName: file.name,
              time: this.getTime()
            })

            cache.saveMessages(arr)

            this.setData({
              messages: arr,
              scrollId: 'msg' + (arr.length - 1)
            })

            socket.sendSocketMessage({
              type: 'user',
              content: data.url,
              msgType: 'file',
              fileName: file.name,
              time: this.getTime()
            })

            wx.hideLoading()

          }

        })

      }

    })

  },

  // =========================
  // 发送位置
  // =========================
  chooseLocation() {

    wx.getLocation({

      type: 'gcj02',

      success: () => {

        wx.chooseLocation({

          success: (res) => {

            let arr = this.data.messages

            arr.push({
              type: 'right',
              msgType: 'location',
              content: res.address,
              name: res.name,
              latitude: res.latitude,
              longitude: res.longitude,
              time: this.getTime()
            })

            cache.saveMessages(arr)

            this.setData({
              messages: arr,
              scrollId: 'msg' + (arr.length - 1)
            })

            socket.sendSocketMessage({
              type: 'user',
              msgType: 'location',
              content: res.address,
              name: res.name,
              latitude: res.latitude,
              longitude: res.longitude,
              time: this.getTime()
            })

          },

          fail: () => {

            wx.showToast({
              title: '位置选择失败',
              icon: 'none'
            })

          }

        })

      },

      fail: () => {

        wx.showModal({
          title: '需要位置权限',
          content: '请允许位置权限',
          showCancel: false
        })

      }

    })

  },

  // =========================
  // 打开地图
  // =========================
  openLocation(e) {

    let latitude = Number(e.currentTarget.dataset.latitude)

    let longitude = Number(e.currentTarget.dataset.longitude)

    wx.openLocation({
      latitude,
      longitude,
      scale: 18
    })

  },

  // =========================
  // 下载文件
  // =========================
  downloadFile(e) {
  

    let url = e.currentTarget.dataset.url

    wx.downloadFile({

      url,

      success: (res) => {

        wx.openDocument({
          filePath: res.tempFilePath,
          showMenu: true
        })

      }

    })

  },

  // =========================
  // 图片预览
  // =========================
  previewImage(e) {

    let url = e.currentTarget.dataset.url

    wx.previewImage({
      urls: [url]
    })

  },

  // =========================
  // 手机号拨打
  // =========================
  makePhoneCall(e) {

    let phone = e.currentTarget.dataset.phone

    wx.makePhoneCall({
      phoneNumber: phone
    })

  },

    // =========================
  // 长按菜单
  // =========================
  showMenu(e) {

    let index = e.currentTarget.dataset.index

    let msg = this.data.messages[index]

    wx.showActionSheet({

      itemList: ['复制', '删除', '转发'],

      success: (res) => {

        // =========================
        // 复制
        // =========================
        if (res.tapIndex === 0) {

          wx.setClipboardData({

            data: msg.content || '',

            success: () => {

              wx.showToast({
                title: '复制成功'
              })

            }

          })

        }

        // =========================
        // 删除
        // =========================
        else if (res.tapIndex === 1) {

          let arr = this.data.messages

          arr.splice(index, 1)

          cache.saveMessages(arr)

          this.setData({
            messages: arr
          })

          wx.showToast({
            title: '删除成功'
          })

        }

        // =========================
        // 转发
        // =========================
        else if (res.tapIndex === 2) {

          wx.showToast({
            title: '转发功能演示成功',
            icon: 'none'
          })

        }

      }

    })

  },

// =========================
// 🤖 AI模式切换
// =========================
toggleAI() {

  let mode = !this.data.aiMode

  this.setData({
    aiMode: mode
  })

  wx.setStorageSync('aiMode', mode)

  wx.showToast({

    title: mode ? 'AI模式已开启' : '普通模式',

    icon: 'none'

  })

},

  // =========================
  // 清空聊天
  // =========================
  clearChat() {

    wx.showModal({

      title: '提示',

      content: '确定清空聊天记录吗？',

      success: (res) => {

        if (res.confirm) {

          cache.clearMessages()

          this.setData({
            messages: []
          })

        }

      }

    })

  }

})