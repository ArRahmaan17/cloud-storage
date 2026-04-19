<script lang="ts">
  import '../app.css';
  import { onMount } from 'svelte';
  import { userToken, userProfile } from '$lib/store';
  
  // This layout acts as the app shell.
  // We check localstorage for auth here initially.
  onMount(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    if (token && user) {
      userToken.set(token);
      userProfile.set(JSON.parse(user));
    }
  });
</script>

<div class="app-container">
  <slot />
</div>

<style>
  .app-container {
    width: 100vw;
    height: 100vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
</style>
