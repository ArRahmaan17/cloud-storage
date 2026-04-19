<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { userToken, userProfile } from '$lib/store';
  import { API_URL } from '$lib/api';

  let username = $state('');
  let password = $state('');
  let loading = $state(false);
  let errorMsg = $state('');
  let isRegistering = $state(false);

  onMount(() => {
    // If already logged in, go to home
    if ($userToken) {
      goto('/');
    }
  });

  async function handleAuth() {
    errorMsg = '';
    loading = true;
    try {
      const endpoint = isRegistering ? '/auth/register' : '/auth/login';
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      if (isRegistering) {
        // Success on register, switch to login
        isRegistering = false;
        errorMsg = 'Registration successful! Please login.';
        username = '';
        password = '';
      } else {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        userToken.set(data.token);
        userProfile.set(data.user);
        goto('/');
      }
    } catch (err: any) {
      errorMsg = err.message || 'An error occurred';
    } finally {
      loading = false;
    }
  }
</script>

<div class="login-wrapper">
  <div class="glass-panel login-box">
    <h2>{isRegistering ? 'Create Account' : 'Welcome Back'}</h2>
    <p class="subtitle">Enter your credentials to access your personal cloud</p>

    {#if errorMsg}
      <div class="error-msg" class:success-msg={errorMsg.includes('successful')}>
        {errorMsg}
      </div>
    {/if}

    <form on:submit|preventDefault={handleAuth}>
      <div class="input-group">
        <label for="username">Username</label>
        <input type="text" id="username" bind:value={username} required placeholder="admin" autocomplete="username" />
      </div>
      <div class="input-group">
        <label for="password">Password</label>
        <input type="password" id="password" bind:value={password} required placeholder="••••••••" autocomplete="current-password" />
      </div>
      
      <button class="btn btn-primary submit-btn" type="submit" disabled={loading}>
        {loading ? 'Processing...' : (isRegistering ? 'Register' : 'Login')}
      </button>
    </form>

    <div class="toggle-auth">
      <span>{isRegistering ? 'Already have an account?' : 'New here?'}</span>
      <button class="toggle-btn" on:click={() => { isRegistering = !isRegistering; errorMsg = ''; }}>
        {isRegistering ? 'Login instead' : 'Create an account'}
      </button>
    </div>
  </div>
</div>

<style>
  .login-wrapper {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    padding: 1rem;
  }

  .login-box {
    width: 100%;
    max-width: 420px;
    padding: 2.5rem;
    animation: fadeIn 0.5s ease;
  }

  h2 {
    font-size: 1.8rem;
    font-weight: 700;
    margin-bottom: 0.5rem;
    color: var(--color-text-main);
  }

  .subtitle {
    color: var(--color-text-muted);
    font-size: 0.95rem;
    margin-bottom: 2rem;
  }

  .input-group {
    margin-bottom: 1.5rem;
  }

  .input-group label {
    display: block;
    font-size: 0.85rem;
    font-weight: 500;
    margin-bottom: 0.5rem;
    color: var(--color-text-muted);
  }

  .input-group input {
    width: 100%;
    padding: 0.75rem 1rem;
    border-radius: 8px;
    background: rgba(0, 0, 0, 0.2);
    border: 1px solid var(--color-border);
    color: var(--color-text-main);
    transition: all 0.2s ease;
  }

  .input-group input:focus {
    outline: none;
    border-color: var(--color-primary);
    box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.2);
  }

  .submit-btn {
    width: 100%;
    margin-top: 1rem;
    font-weight: 600;
    font-size: 1rem;
  }

  .toggle-auth {
    margin-top: 2rem;
    text-align: center;
    font-size: 0.9rem;
    color: var(--color-text-muted);
  }

  .toggle-btn {
    color: var(--color-primary);
    font-weight: 500;
    margin-left: 0.5rem;
  }

  .toggle-btn:hover {
    color: var(--color-primary-hover);
    text-decoration: underline;
  }

  .error-msg {
    background: rgba(239, 68, 68, 0.1);
    border-left: 4px solid var(--color-danger);
    color: #fca5a5;
    padding: 0.75rem;
    border-radius: 4px;
    margin-bottom: 1.5rem;
    font-size: 0.9rem;
  }

  .success-msg {
    background: rgba(16, 185, 129, 0.1);
    border-left: 4px solid var(--color-success);
    color: #6ee7b7;
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
</style>
