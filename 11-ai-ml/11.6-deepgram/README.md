# 11.6 Deepgram 语音识别 (2025)

Deepgram 是全球最快的语音转文字 (ASR) 引擎之一。

## 1. 实时流式转录

通过 Cloudflare Workers 的 WebSocket 支持 + Deepgram 的实时 API，你可以构建实时的语音助手或会议记录工具。

## 2. 模型调用

```javascript
// 上传音频文件进行转录
const audioData = await request.arrayBuffer();

const response = await env.AI.run(
  "@partner/deepgram/nova-2-general", 
  {
    audio: [...new Uint8Array(audioData)], // 传入音频字节
    language: "zh-CN", // 支持中文
    smart_format: true // 自动添加标点符号和段落
  }
);

// response: { text: "你好，欢迎使用 Cloudflare。" }
```

相比 Whisper，Deepgram 对于长音频、多语种混合和专业术语的处理通常更好。

---

[下一节: 11.7 Vectorize 向量数据库](../11.7-vectorize/)
