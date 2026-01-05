# 9.7 媒体处理应用

处理音视频 (转码、截图、裁剪) 是典型的 CPU 密集型任务，也是 Workers 的软肋。Containers 通过支持 **FFmpeg** 完美弥补了这一点。

## 1. 场景

*   **视频缩略图**: 用户上传视频到 R2，触发容器生成封面图。
*   **音频转码**: 将上传的 .wav 转为 .mp3 以节省带宽。
*   **图片处理**: 使用 ImageMagick 进行复杂的图片合成（比 Workers 的 Image Resizing 更灵活）。

## 2. 架构流程

```mermaid
graph LR
    User[用户] --> |上传文件| worker[Worker]
    worker --> |PUT| R2[(R2 Bucket)]
    worker --> |Service Binding <br> (Task)| Container[Container (FFmpeg)]
    Container --> |GET| R2
    Container --> |Processing| Container
    Container --> |PUT Result| R2
```

## 3. Dockerfile 配方

要使用 FFmpeg，只需在 Dockerfile 中安装：

```dockerfile
FROM python:3.9-slim

# 安装 ffmpeg
RUN apt-get update && apt-get install -y ffmpeg

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .

CMD ["python", "processor.py"]
```

## 4. 代码示例 (processor.py)

```python
import subprocess
import os

def generate_thumbnail(input_path, output_path):
    # 调用系统级 ffmpeg 命令
    # -i input -ss 00:00:01 -vframes 1 output
    cmd = [
        "ffmpeg", 
        "-i", input_path,
        "-ss", "00:00:01.000",
        "-vframes", "1",
        output_path
    ]
    subprocess.run(cmd, check=True)
```

**注意**: 这里的 `input_path` 和 `output_path` 通常是指向 `/tmp` 目录。你需要先从 R2 下载文件到 `/tmp`，处理完后再上传回 R2。

---

[下一节: 9.8 实战项目：多语言微服务架构](../9.8-project-container-app/)
