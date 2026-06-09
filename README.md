********************************启动后端服务器*********************************
只需要在根目录双击start-server.bat文件打开终端

查看到本机的IP以后去修改配置文件，配置文件位置为utils/config.js

********************************项目目录*********************************
chat-app/
│
├── app.js                  //根目录
├── app.json                //全局页面配置
├── app.wxss                //全局样式
├── sitemap.json
├── project.config.json
│
├── utils/                  //工具目录
│   ├── websocket.js        // WebSocket封装
│   ├── cache.js            // 本地缓存
│   ├── request.js          // API请求封装
│   └── tools.js            // 工具函数
│
├── images/
│   ├── location.png
│   ├── file.png
│   ├── image.png
│   └── user.png
│
├── pages/                  //页面目录
│   │
│   ├── login/              //登录
│   │   ├── login.wxml
│   │   ├── login.js
│   │   ├── login.wxss
│   │   └── login.json
│   │
│   ├── chat/               //整个项目核心
│   │   ├── chat.wxml
│   │   ├── chat.js
│   │   ├── chat.wxss
│   │   └── chat.json
│   │
│   └── setting/                //缓存
│       ├── setting.wxml
│       ├── setting.js
│       ├── setting.wxss
│       └── setting.json
│
└── start-server.bat
└── server/
    ├── package.json
    ├── server.js
    └── uploads/
