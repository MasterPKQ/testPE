/**
 * Token Store - Singleton pattern
 * Stores token accessible by non-React code (like apiClient)
 */

class TokenStore {
  private token: string = '';

  setToken(token: string) {
    this.token = token;
    console.log('🔐 Token stored in TokenStore');
  }

  getToken(): string {
    return this.token;
  }

  clearToken() {
    this.token = '';
    console.log('🗑️ Token cleared from TokenStore');
  }
}

// Export singleton instance
export const tokenStore = new TokenStore();
