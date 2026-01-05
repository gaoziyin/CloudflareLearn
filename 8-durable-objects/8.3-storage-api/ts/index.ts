// Todo List Durable Object (TypeScript)
interface Env {
    TODO_LIST: DurableObjectNamespace;
}

export class TodoList {
    private storage: DurableObjectStorage;

    constructor(state: DurableObjectState, env: Record<string, unknown>) {
        this.storage = state.storage;
    }

    async fetch(request: Request): Promise<Response> {
        const url = new URL(request.url);

        // GET /todos - 列出所有
        if (request.method === "GET" && url.pathname === "/todos") {
            const todos = await this.storage.list<string>();
            const result = Array.from(todos.entries()).map(([key, value]) => ({
                id: key,
                title: value
            }));
            return Response.json(result);
        }

        // POST /todos -创建
        if (request.method === "POST" && url.pathname === "/todos") {
            const { title } = await request.json<{ title: string }>();
            const id = crypto.randomUUID();
            await this.storage.put(id, title);
            return Response.json({ id, title }, { status: 201 });
        }

        // DELETE /todos/:id - 删除
        if (request.method === "DELETE" && url.pathname.startsWith("/todos/")) {
            const id = url.pathname.split("/")[2];
            await this.storage.delete(id);
            return new Response(null, { status: 204 });
        }

        return new Response("Not Found", { status: 404 });
    }
}

export default {
    async fetch(request: Request, env: Env): Promise<Response> {
        const id = env.TODO_LIST.idFromName("user-todos");
        const stub = env.TODO_LIST.get(id);
        return stub.fetch(request);
    }
};

export { TodoList };
