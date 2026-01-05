from flask import Flask, request, jsonify
import os

app = Flask(__name__)

@app.route('/predict', methods=['POST'])
def predict():
    # 模拟一个机器学习预测
    # 实际上这里会调用 sklearn 或 pytorch 模型
    data = request.json
    features = data.get('features', [])
    
    # 假设逻辑：特征和大于 10 为类别 A，否则为 B
    score = sum(features)
    if score > 10:
        result = "Category A"
    else:
        result = "Category B"
        
    return jsonify({
        "input_features": features,
        "prediction": result,
        "score": score
    })

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 8080))
    app.run(host='0.0.0.0', port=port)
