import { walletResponse, type WalletEnv } from './wallet';

export default {
  fetch(request: Request, env: WalletEnv): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/wallet') return walletResponse(request, env);
    return env.ASSETS.fetch(request);
  },
};
