interface Env {
    TURNSTILE_SECRET_KEY: string;
}

interface TurnstileResponse {
    success: boolean;
    "error-codes"?: string[];
    challenge_ts?: string;
    hostname?: string;
}

export default {
    async fetch(request: Request, env: Env): Promise<Response> {
        if (request.method === "POST") {
            const formData = await request.formData();
            const token = formData.get("cf-turnstile-response");
            const ip = request.headers.get("CF-Connecting-IP");

            // 向 Cloudflare 验证 Token
            const verifyResult = await fetch(
                "https://challenges.cloudflare.com/turnstile/v0/siteverify",
                {
                    method: "POST",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({
                        secret: env.TURNSTILE_SECRET_KEY, // 你的 Secret Key
                        response: token,
                        remoteip: ip
                    })
                }
            );

            const outcome = await verifyResult.json<TurnstileResponse>();
            if (!outcome.success) {
                return new Response("Robot detected!", { status: 403 });
            }

            // 验证通过，处理业务逻辑...
            return new Response("Human verified via Turnstile!");
        }

        return new Response("Method not allowed", { status: 405 });
    }
};
