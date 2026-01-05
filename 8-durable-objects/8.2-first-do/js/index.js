export default {
  async fetch(request, env) {
    // 假设我们为每个用户创建一个计数器，这里为了演示简化为全局一个
    const id = env.COUNTER.idFromName("global-counter");
    const stub = env.COUNTER.get(id);
    return await stub.fetch(request);
  }
};

export { Counter } from "./counter";
