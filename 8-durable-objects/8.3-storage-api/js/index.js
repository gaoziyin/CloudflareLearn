export class TodoList {
    constructor(state, env) {
        this.storage = state.storage;
    }

    async fetch(request) {
        const url = new URL(request.url);

        if (url.pathname === "/add" && request.method === "POST") {
            const task = await request.json();
            const id = crypto.randomUUID();
            // Store with prefix "task:"
            await this.storage.put(`task:${id}`, { ...task, id, created: Date.now() });
            return new Response(JSON.stringify({ id }), { status: 201 });
        }

        if (url.pathname === "/list") {
            // List all keys starting with "task:"
            const tasksMap = await this.storage.list({ prefix: "task:" });
            const tasks = Array.from(tasksMap.values());
            return new Response(JSON.stringify(tasks));
        }

        if (url.pathname === "/clear" && request.method === "DELETE") {
            // Delete all tasks
            const tasksMap = await this.storage.list({ prefix: "task:" });
            const keys = Array.from(tasksMap.keys());
            await this.storage.delete(keys);
            return new Response("Cleared");
        }

        return new Response("Method not allowed", { status: 405 });
    }
}

export default {
    async fetch(request, env) {
        const id = env.TODO_LIST.idFromName("default-list");
        const stub = env.TODO_LIST.get(id);
        return stub.fetch(request);
    }
}
