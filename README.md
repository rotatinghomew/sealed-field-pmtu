# 加密回传的路径 MTU 证据与续传

两路回环适配器分别提供链路、探测和分片观察。资料是可直接比较的短合成字节。

## 资料约定

routes 指定 path、epoch、方向及可交付类别，pmtu 指网络包总长，overhead 为密封头及标签的总开销。许可的起止时刻均是合成时钟。objects 指向原字节和摘要。sent 是适配器实际观察到的发出记录，起止字节为半开区间，packet 引用发送端确认记录，null range 表示探测。
hints 是盲目不能采信的链路观察。receipts.reporter 来自相应的合成收端或链路适配端，指示 probe-ack、range-ack 或 complete。fragmentObservations 的实际数据为 Base64，authenticated 来自合成认证接收端。range-ack 只确认指定对象和字节区间，不能直接确认本次重新分割后的编号。ID 的命名域为其所属路径和代次。

资料均为合成，位于 `data/records.json`。原始媒体、报文或分片在需要时由记录引用。各类输入的时间表示到达时刻或各自声明的时刻，按字段含义读取。

## 本地运行

需要 Node.js 22。使用标准库，无需下载 npm 依赖。运行 `npm test` 检查约定中的真实数据和本地观察入口。用 `npm run peer -- 0` 启动原始观察端，它输出随机选取的回环地址。向 `/observe` POST 合成消息会收到 202。用 GET `/observations` 查本次进程原样收到的 Base64 字节。可分别启动不同角色的观察端。

同行和观察端只提供既有输入、回执数据与实际收发观察。
