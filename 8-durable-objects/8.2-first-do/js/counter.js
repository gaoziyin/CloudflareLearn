export class Counter {
    constructor(state, env) {
        this.storage = state.storage;
    }

    async fetch(request) {
        let url = new URL(request.url);
        let value = (await this.storage.get("value")) || 0;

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
