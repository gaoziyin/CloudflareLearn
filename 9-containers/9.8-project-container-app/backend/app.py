from flask import Flask, request, send_file
import time
import io
import os

app = Flask(__name__)

@app.route('/generate', methods=['POST'])
def generate():
    data = request.json
    prompt = data.get("prompt", "")
    
    print(f"Generating image for prompt: {prompt}")
    
    # 模拟“重计算” (AI 推理通常需要时间)
    time.sleep(1.0) 
    
    # 实际上这里应该是 diffusion model 的推理结果
    # 这里我们返回一个简单的 1x1 像素图片作为 Mock
    img_byte_arr = io.BytesIO(b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x06\x00\x00\x00\x1f\x15\xc4\x89\x00\x00\x00\nIDATx\x9cc\x00\x01\x00\x00\x05\x00\x01\r\n-\xb4\x00\x00\x00\x00IED')
    img_byte_arr.seek(0)
    
    return send_file(img_byte_arr, mimetype='image/png')

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 8080))
    app.run(host='0.0.0.0', port=port)
