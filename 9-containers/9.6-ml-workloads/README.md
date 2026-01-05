# 9.6 机器学习工作负载

Workers AI (Cloudflare 的 Serverless GPU) 非常棒，但如果你有一套自定义的 PyTorch/TensorFlow 模型，或者需要使用 Scikit-Learn 进行传统机器学习预测，Containers 是唯一的选择。

## 1. 为什么选择 Containers for ML?

*   **环境控制**: 你可以安装特定版本的 `torch`, `pandas`, `scikit-learn`。
*   **内存**: 你可以请求高达 8GB 的内存 (X-Large 规格)，足以加载中等大小的模型。
*   **Python 生态**: 无缝迁移现有的 Python 训练/推理代码。

## 2. 示例：Scikit-Learn 预测服务

我们将构建一个简单的 API，基于鸢尾花数据集 (Iris) 进行分类预测。

### `requirements.txt`
```text
flask==3.0.0
scikit-learn==1.3.2
numpy==1.26.0
```

### `app.py`
```python
import os
from flask import Flask, request, jsonify
from sklearn.datasets import load_iris
from sklearn.linear_model import LogisticRegression
import numpy as np

app = Flask(__name__)

# 1. 在启动时加载和训练模型 (为了演示，实际应用应该加载预训练的 .pkl 文件)
print("Training model...")
iris = load_iris()
clf = LogisticRegression(random_state=42, max_iter=200).fit(iris.data, iris.target)
print("Model ready.")

@app.route('/predict', methods=['POST'])
def predict():
    data = request.json
    # data e.g. {"features": [5.1, 3.5, 1.4, 0.2]}
    
    features = np.array(data['features']).reshape(1, -1)
    prediction = clf.predict(features)
    class_name = iris.target_names[prediction][0]
    
    return jsonify({
        "class_id": int(prediction[0]),
        "class_name": class_name
    })

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 8080))
    app.run(host='0.0.0.0', port=port)
```

## 3. 性能提示

*   **模型加载**: 模型加载比较耗时。由于 Containers 会“热启动”，所以只有第一个请求需要等待模型加载。后续请求直接命中内存中的模型，速度飞快。
*   **并发**: 默认 Flask 是同步的。生产环境建议使用 `gunicorn` 或 `uvicorn` (FastAPI) 来处理并发。

---

[下一节: 9.7 媒体处理应用](../9.7-media-processing/)
