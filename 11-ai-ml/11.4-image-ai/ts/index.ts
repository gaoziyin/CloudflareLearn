interface Env {
    AI: Ai;
}

export default {
    async fetch(request: Request, env: Env): Promise<Response> {
        const url = new URL(request.url);
        const prompt = url.searchParams.get("prompt") || "a cute cat astronaut";

        const inputs = {
            prompt: prompt,
            num_steps: 20,
            guidance: 7.5
        };

        const response = await env.AI.run(
            "@cf/stabilityai/stable-diffusion-xl-base-1.0",
            inputs
        );

        return new Response(response, {
            headers: {
                "content-type": "image/png"
            }
        });
    }
};
