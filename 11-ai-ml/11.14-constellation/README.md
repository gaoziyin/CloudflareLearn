# 11.14 Constellation (ONNX Runtime)

虽然 Workers AI 提供了很多模型，但有时你需要运行自己训练的小型模型（如简单的分类器、风格迁移）。

**Constellation** 是 Workers 里的 **ONNX Runtime**。它允许你在 **CPU** 上运行 `.onnx` 格式的模型。

## 1. 适用场景

*   **轻量级推理**: 不需要 GPU 的重型算力。
*   **传统 ML**: Scikit-learn 的随机森林、SVM 等模型可以转为 ONNX 运行。
*   **极低延迟**: 本地 CPU 执行，不需要调度到 GPU 节点。

## 2. 使用步骤

1.  **上传模型**: `wrangler constellation model upload my-model model.onnx`
2.  **调用**:
    ```javascript
    const script = await env.constellation.getScript("my-model");
    const input = new Tensor("float32", [1, 4], [5.1, 3.5, 1.4, 0.2]);
    const output = await script.run(input);
    ```

这是对 Workers AI (GPU) 的完美补充。

---

[下一节: 11.15 实战项目：AI 聊天机器人](../11.15-project-ai-chatbot/)
