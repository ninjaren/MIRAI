<h1 align="center">MIRAI</h1>
<p align="center"><strong>四款 AI 陪伴機器人，共用一套控制架構</strong></p>
<p align="center">RobotCore 0.1 · Python 3.10+ · Blender 外觀原型</p>
<p align="center"><a href="https://mirai.allenlin.workers.dev/"><strong>打開介紹網站</strong></a></p>

![三款履帶式機器人的 Blender 渲染圖，左為粉白色的桃桃兔，中間是展開藍色雙翼的波波魟，右為淡紫色的露露貓](docs/images/mirai-pets.png)

<p align="center">桃桃兔 MOMO　·　波波魟 BOBO　·　露露貓 LULU</p>

想像三個人坐在桌邊，其中一個人喊了聲「波波！」。波波魟的眼睛先看向聲音傳來的方向，接著彎成兩道笑眼，雙翼也跟著拍了兩下。

這是 MIRAI 第一台原型 **波波魟** 想做到的互動。最先要解決的問題是，鏡頭裡有好幾張臉時，波波該看向誰？

[MIRAI 介紹網站](https://mirai.allenlin.workers.dev/)的首頁可以直接試這段互動，按下按鈕，看波波轉眼看向叫牠的人。網站也用示意圖介紹聊天、認人、隱私設定和桌機管理畫面，網頁原始碼放在 [website/public](website/public)。

**目前可以在電腦上執行離線模擬器**，比較四款機器人收到同一個指令時會產生哪些事件。視聽追蹤、螢幕動畫、馬達控制及桌機 AI 服務仍在設計階段。頁面中的圖片都是 Blender 渲染圖。

[快速開始](#快速開始) · [四款機器人](#四款機器人) · [波波魟怎麼找到說話的人](#波波魟怎麼找到說話的人) · [四板架構](#四板架構) · [開發進度](#開發進度)

## 快速開始

下載專案後，在專案根目錄開啟終端機。只需 Python 3.10 以上版本和標準函式庫，無須連接開發板、攝影機或麥克風。

```sh
cd RobotCore
python robot.py
python -m unittest -v
```

若系統使用 `python3`，請把兩行指令中的 `python` 換成 `python3`。

`robot.py` 會依序列印四款機器人收到 `happy` 時的 JSON 事件。想單獨看看波波魟的反應，可以在同一個 `RobotCore` 目錄啟動 Python，執行以下程式。

```python
from robot import Robot

bobo = Robot("bobo_001")
for event in bobo.command("happy"):
    print(event["module"], event["payload"])
```

預期輸出

```text
display {'face': 'laugh'}
motion {'wings': 'flap'}
```

第一筆事件指定笑臉，第二筆指定拍動雙翼。完整事件帶有 `simulation: true`，模擬器只輸出資料，不會驅動硬體。可以從 [robots.json](RobotCore/robots.json) 修改各機型的反應，再執行一次比較結果。

## 四款機器人

| 機型 | 模擬器 ID | 收到 `happy` 時產生的事件 |
|---|---|---|
| 波波魟 BOBO | `bobo_001` | 顯示笑臉，拍動雙翼 |
| 桃桃兔 MOMO | `momo_001` | 微笑、臉紅，豎起兔耳 |
| 露露貓 LULU | `lulu_001` | 瞇起眼睛，發出呼嚕聲 |
| 阿斯拉 ASURADA | `asurada_001` | 左右燈條各亮六格，四眼透鏡旋轉 45° |

<p align="center">
  <img src="docs/images/asurada-v2.png" width="650" alt="阿斯拉 V2 的金屬灰頭部、中央四顆綠色透鏡、兩側紅色分段燈與履帶底盤">
  <br>
  <em>阿斯拉 V2 · 頭部左右偏轉與四眼透鏡旋轉分別控制</em>
</p>

目前只有阿斯拉支援 `yaw` 指令，允許範圍為 −135° 到 +135°。試著對波波魟送出相同指令，模擬器會以 `ValueError` 拒絕。這項差異也寫進了[單元測試](RobotCore/test_robot.py)。

## 波波魟怎麼找到說話的人

我們希望波波魟能先看向呼叫者，即使還不知道對方的名字。以下是預計在機身上完成的流程。

1. **找到人臉。** 攝影機偵測畫面中的人臉，為每個目標分配暫時的追蹤 ID。
2. **找出聲音方向。** 四顆 INMP441 固定在機身的左前、右前、右後及左後。感知板比對同一時間的聲音方向與人臉位置。
3. **決定看向誰。** 主控選定目標，顯示板更新眼神。兩個人靠得太近或同時呼叫時，先保持原本的注視方向，必要時開口詢問。
4. **需要時才辨識身分。** 需要個人化回應時，才擷取目標人臉並加密送往家中桌機。若目標已離開，就丟棄先前的辨識結果。

## 四板架構

四款機器人共用兩片 ESP32-S3 N16R8 和兩片 ESP32-P4。下圖以波波魟的硬體規劃為例。

```mermaid
flowchart TB
    PC["Windows 桌機 · AI 服務"] <-->|"Wi-Fi · mTLS"| C["01 CORE · ESP32-S3"]
    C <-->|"SPI · 影音"| P["02 PERCEPTION · ESP32-P4"]
    C <--> B["CAN Bus · 指令、狀態、心跳"]
    P <--> B
    B <--> D["03 DISPLAY · ESP32-P4"]
    B <--> M["04 MOTION · ESP32-S3"]
    P --- AV["攝影機、四麥克風、喇叭"]
    D --- LCD["表情螢幕、背部副屏、燈光"]
    M --- ACT["雙翼、雙履帶、感測器"]
```

| 模組 | 選定硬體 | 主要工作 |
|---|---|---|
| CORE | ESP32-S3 N16R8 | 唯一對外連線入口，驗證裝置、選擇互動目標、協調各板 |
| PERCEPTION | 微雪 ESP32-P4-Pico | 在機身追蹤人臉、估算聲源方向、收音及播放語音 |
| DISPLAY | 微雪 ESP32-P4-WIFI6-Touch-LCD-5 | 在本地繪製 5 吋主屏表情、更新 2.4 吋背部資訊螢幕及燈效 |
| MOTION | ESP32-S3 N16R8 | 控制雙翼與履帶，獨立處理動作逾時、限位及停機 |

四板透過 CAN Bus 交換短訊息，CORE 和 PERCEPTION 另用 SPI 傳送影音。UART 僅供除錯。

### 隱私與動作安全

- 在家與外出都要求機器人和桌機雙向驗證。驗證失敗時禁止傳送影音、接受遠端控制或退回明文連線。預設不保存原始影音。
- 桌機失聯時，設計上應停止遠端動作及影音擷取，顯示「無法連接」。重連後不重播舊動作。
- 模擬器的 `move` 接受 1～20 的整數速度百分比，逾時為 300 ms。呼叫端必須執行 `tick()` 才會觸發逾時停止。實機仍需獨立看門狗與硬體急停，接馬達前須先以假負載驗證。

## 開發進度

- [x] 四款機型的 Blender 外觀原型與渲染圖
- [x] [RobotCore 0.1 離線模擬器](RobotCore/robot.py) 與五項單元測試
- [x] 四板分工及第一版 GPIO 配置
- [ ] 通訊協定 v1 與桌機雙端回環測試，涵蓋分包、去重、逾時及斷線
- [ ] 雙向憑證驗證、四板 CAN 與 SPI 實測
- [ ] 四路收音同步、多人追蹤及雙屏表情整合
- [ ] 波波魟桌面原型、動力安全驗證與履帶測試

本頁展示的外觀模型仍在設計階段。公開內容包含模擬器、測試、渲染圖與介紹網站，Blender 原始檔及機構設計資料保留於本機。
