export class Counter {
    private storage: DurableObjectStorage;

    constructor(state: DurableObjectState, env: Record<string, unknown>) {
        this.storage = state.storage;
    }

    async fetch(request: Request): Promise<Response> {
        const url = new URL(request.url);
        let value = (await this.storage.get<number>("value")) || 0;

        switch (url.pathname) {
            case "/increment":
                ++value;
                await this.storage.put("value", value);
                break;
            case "/decrement":
                --value;
                await this.storage.put("value", value);
                break;
            case "/reset":
                value = 0;
                await this.storage.put("value", value);
                break;
        }

        return new Response(`Current value: ${value}`);
    }
}
