<script lang="ts">
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import { userToken, userProfile } from "$lib/store";
  import { fetchWithAuth, API_URL } from "$lib/api";
  import { isTauri, nativeSaveAs } from "$lib/tauri";

  interface FileData {
    id: number;
    filename: string;
    original_name: string;
    mimetype: string;
    size: string;
    created_at: string;
  }

  let files = $state<FileData[]>([]);
  let loading = $state(true);
  let viewMode = $state<"grid" | "list">("list");
  let uploadProgress = $state(0);
  let isUploading = $state(false);
  let dragHover = $state(false);
  let toastMessage = $state("");
  let fileInput: HTMLInputElement;

  function showToast(msg: string) {
    toastMessage = msg;
    setTimeout(() => (toastMessage = ""), 3000);
  }

  onMount(async () => {
    if (!$userToken) {
      const token = localStorage.getItem("token");
      if (!token) {
        goto("/login");
        return;
      }
    }
    await loadFiles();
  });

  async function loadFiles() {
    loading = true;
    try {
      const res = await fetchWithAuth("/files");
      if (res.ok) {
        const data = await res.json();
        files = data.files;
      }
    } catch (err) {
      console.error(err);
    } finally {
      loading = false;
    }
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    userToken.set(null);
    userProfile.set(null);
    goto("/login");
  }

  function formatBytes(bytes: number, decimals = 2) {
    if (!+bytes) return "0 Bytes";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
  }

  async function uploadFile(file: File) {
    if (!file) return;

    isUploading = true;
    uploadProgress = 0;

    const formData = new FormData();
    formData.append("file", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_URL}/upload`);
    xhr.setRequestHeader("Authorization", `Bearer ${$userToken}`);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        uploadProgress = Math.round((event.loaded * 100) / event.total);
      }
    };

    xhr.onload = async () => {
      isUploading = false;
      if (xhr.status === 201) {
        await loadFiles();
      } else {
        alert("Upload failed: " + xhr.responseText);
      }
    };

    xhr.onerror = () => {
      isUploading = false;
      alert("Network Error occurred during upload");
    };

    xhr.send(formData);
  }

  function triggerFileInput() {
    fileInput.click();
  }

  function handleFileSelect(event: Event) {
    const target = event.target as HTMLInputElement;
    if (target.files?.length) {
      uploadFile(target.files[0]);
    }
  }

  function handleDrop(event: DragEvent) {
    dragHover = false;
    if (event.dataTransfer?.files.length) {
      uploadFile(event.dataTransfer.files[0]);
    }
  }

  async function downloadFile(file: FileData) {
    try {
      const resp = await fetchWithAuth(`/download/${file.id}`);
      if (!resp.ok) throw new Error("Download failed");
      const blob = await resp.blob();

      if (isTauri) {
        // Desktop: native "Save As" dialog
        const bytes = new Uint8Array(await blob.arrayBuffer());
        const result = await nativeSaveAs(file.original_name, bytes);
        if (result.success) {
          showToast(`Saved to ${result.path}`);
        }
      } else {
        // Browser: standard blob download
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = file.original_name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
      }
    } catch (e) {
      console.error(e);
      alert("Could not download file");
    }
  }
</script>

<div class="dashboard">
  <!-- Header Navbar -->
  <header class="glass-panel main-header">
    <div class="logo">
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"
        ></path>
        <path d="M12 12v9"></path>
        <path d="m8 17 4-4 4 4"></path>
      </svg>
      <span>CloudDrive</span>
    </div>

    <div class="user-actions">
      <div class="user-info">
        <div class="avatar">
          {$userProfile?.username?.charAt(0).toUpperCase() || "U"}
        </div>
        <span>{$userProfile?.username || "User"}</span>
      </div>
      <button class="btn btn-logout" on:click={handleLogout}>Logout</button>
    </div>
  </header>

  <!-- Main Content -->
  <main class="content-wrapper">
    <!-- Toolbar -->
    <div class="toolbar">
      <div class="breadcrumbs">
        <span class="crumb">My Files</span>
        <span class="separator">/</span>
        <span class="crumb active">Home</span>
      </div>

      <div class="actions">
        <div class="view-toggles">
          <button
            class="toggle"
            class:active={viewMode === "list"}
            on:click={() => (viewMode = "list")}
            title="List View"
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              stroke="currentColor"
              stroke-width="2"
              fill="none"
              stroke-linecap="round"
              stroke-linejoin="round"
              ><line x1="8" y1="6" x2="21" y2="6"></line><line
                x1="8"
                y1="12"
                x2="21"
                y2="12"
              ></line><line x1="8" y1="18" x2="21" y2="18"></line><line
                x1="3"
                y1="6"
                x2="3.01"
                y2="6"
              ></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line
                x1="3"
                y1="18"
                x2="3.01"
                y2="18"
              ></line></svg
            >
          </button>
          <button
            class="toggle"
            class:active={viewMode === "grid"}
            on:click={() => (viewMode = "grid")}
            title="Grid View"
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              stroke="currentColor"
              stroke-width="2"
              fill="none"
              stroke-linecap="round"
              stroke-linejoin="round"
              ><rect x="3" y="3" width="7" height="7"></rect><rect
                x="14"
                y="3"
                width="7"
                height="7"
              ></rect><rect x="14" y="14" width="7" height="7"></rect><rect
                x="3"
                y="14"
                width="7"
                height="7"
              ></rect></svg
            >
          </button>
        </div>

        <input
          type="file"
          bind:this={fileInput}
          style="display:none;"
          on:change={handleFileSelect}
        />
        <button
          class="btn btn-primary"
          on:click={triggerFileInput}
          disabled={isUploading}
        >
          <svg
            viewBox="0 0 24 24"
            width="16"
            height="16"
            stroke="currentColor"
            stroke-width="2"
            fill="none"
            stroke-linecap="round"
            stroke-linejoin="round"
            style="margin-right: 6px;"
            ><line x1="12" y1="5" x2="12" y2="19"></line><line
              x1="5"
              y1="12"
              x2="19"
              y2="12"
            ></line></svg
          >
          Upload
        </button>
      </div>
    </div>

    <!-- Upload Progress Bar -->
    {#if isUploading}
      <div class="upload-progress-container glass-panel">
        <div class="progress-info">
          <span>Uploading file...</span>
          <span>{uploadProgress}%</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" style="width: {uploadProgress}%"></div>
        </div>
      </div>
    {/if}

    <!-- File area (Drag & Drop) -->
    <div
      class="file-explorer glass-panel"
      class:drag-hover={dragHover}
      on:dragover|preventDefault={() => (dragHover = true)}
      on:dragleave|preventDefault={() => (dragHover = false)}
      on:drop|preventDefault={handleDrop}
    >
      {#if loading}
        <div class="empty-state">
          <div class="spinner"></div>
          <p>Loading files...</p>
        </div>
      {:else if files.length === 0}
        <div class="empty-state">
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--color-text-muted)"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            ><path
              d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"
            ></path><polyline points="13 2 13 9 20 9"></polyline></svg
          >
          <h3>No files yet</h3>
          <p>Drag and drop a file anywhere, or click Upload to get started.</p>
        </div>
      {:else if viewMode === "list"}
        <div class="file-list">
          <div class="list-header">
            <div class="col-name">Name</div>
            <div class="col-size">Size</div>
            <div class="col-date">Date</div>
            <div class="col-actions"></div>
          </div>
          {#each files as file}
            <div class="list-row" on:dblclick={() => downloadFile(file)}>
              <div class="col-name file-title">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="file-icon"
                  ><path
                    d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"
                  ></path><polyline points="13 2 13 9 20 9"></polyline></svg
                >
                {file.original_name}
              </div>
              <div class="col-size">{formatBytes(Number(file.size))}</div>
              <div class="col-date">
                {new Date(file.created_at).toLocaleDateString()}
              </div>
              <div class="col-actions">
                <button
                  class="action-btn"
                  title="Download"
                  on:click={() => downloadFile(file)}
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    stroke="currentColor"
                    stroke-width="2"
                    fill="none"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    ><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"
                    ></path><polyline points="7 10 12 15 17 10"></polyline><line
                      x1="12"
                      y1="15"
                      x2="12"
                      y2="3"
                    ></line></svg
                  >
                </button>
              </div>
            </div>
          {/each}
        </div>
      {:else}
        <div class="file-grid">
          {#each files as file}
            <!-- svelte-ignore a11y-click-events-have-key-events -->
            <!-- svelte-ignore a11y-no-static-element-interactions -->
            <div
              class="grid-item card-hover"
              on:click={() => downloadFile(file)}
            >
              <div class="file-preview">
                <svg
                  width="40"
                  height="40"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--color-primary)"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  ><path
                    d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"
                  ></path><polyline points="13 2 13 9 20 9"></polyline></svg
                >
              </div>
              <div class="file-info">
                <h4 title={file.original_name}>{file.original_name}</h4>
                <span>{formatBytes(Number(file.size))}</span>
              </div>
            </div>
          {/each}
        </div>
      {/if}
    </div>
  </main>
</div>

{#if toastMessage}
  <div class="toast">
    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
    {toastMessage}
  </div>
{/if}

<style>
  .dashboard {
    height: 100vh;
    display: flex;
    flex-direction: column;
  }

  .main-header {
    border-radius: 0;
    border-top: none;
    border-left: none;
    border-right: none;
    padding: 0 2rem;
    height: 64px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    z-index: 10;
  }

  .logo {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 1.25rem;
    font-weight: 700;
    color: var(--color-primary);
  }

  .user-actions {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .user-info {
    display: flex;
    align-items: center;
    gap: 10px;
    background: rgba(255, 255, 255, 0.05);
    padding: 4px 12px 4px 4px;
    border-radius: 20px;
    font-size: 0.9rem;
  }

  .avatar {
    width: 28px;
    height: 28px;
    background: var(--color-accent);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
    color: white;
  }

  .btn-logout {
    opacity: 0.7;
    font-size: 0.85rem;
    padding: 0.4rem 0.8rem;
    border: 1px solid var(--color-border);
    color: var(--color-text-main);
  }
  .btn-logout:hover {
    opacity: 1;
    background: rgba(255, 255, 255, 0.05);
  }

  .content-wrapper {
    flex: 1;
    overflow: hidden;
    padding: 2rem;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .breadcrumbs {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 1.1rem;
  }

  .crumb {
    color: var(--color-text-muted);
    font-weight: 500;
  }
  .crumb.active {
    color: var(--color-text-main);
  }
  .separator {
    color: var(--color-border);
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .view-toggles {
    display: flex;
    background: var(--color-bg-panel);
    border: 1px solid var(--color-border);
    border-radius: 8px;
    overflow: hidden;
  }

  .toggle {
    padding: 0.4rem 0.6rem;
    color: var(--color-text-muted);
    transition: all 0.2s;
  }
  .toggle:hover {
    background: rgba(255, 255, 255, 0.05);
  }
  .toggle.active {
    background: rgba(99, 102, 241, 0.2);
    color: var(--color-primary);
  }

  .file-explorer {
    flex: 1;
    overflow-y: auto;
    padding: 1.5rem;
    transition: all 0.3s ease;
  }

  .file-explorer.drag-hover {
    border-color: var(--color-primary);
    background: rgba(99, 102, 241, 0.1);
  }

  .empty-state {
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: var(--color-text-muted);
    text-align: center;
    animation: fadeIn 0.4s ease;
  }

  .empty-state h3 {
    margin-top: 1rem;
    color: var(--color-text-main);
    font-size: 1.2rem;
  }

  .empty-state p {
    margin-top: 0.5rem;
    font-size: 0.95rem;
  }

  /* List View */
  .file-list {
    display: flex;
    flex-direction: column;
  }

  .list-header {
    display: flex;
    padding: 1rem;
    border-bottom: 1px solid var(--color-border);
    color: var(--color-text-muted);
    font-size: 0.85rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .list-row {
    display: flex;
    padding: 1rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    align-items: center;
    transition: all 0.2s;
    cursor: pointer;
  }

  .list-row:hover {
    background: rgba(255, 255, 255, 0.03);
  }

  .col-name {
    flex: 3;
    display: flex;
    align-items: center;
    gap: 12px;
    font-weight: 500;
  }
  .file-icon {
    color: var(--color-primary);
  }
  .col-size {
    flex: 1;
    color: var(--color-text-muted);
    font-size: 0.9rem;
  }
  .col-date {
    flex: 1;
    color: var(--color-text-muted);
    font-size: 0.9rem;
  }
  .col-actions {
    flex: 0.5;
    text-align: right;
  }

  .action-btn {
    padding: 6px;
    border-radius: 6px;
    color: var(--color-text-muted);
  }
  .action-btn:hover {
    background: rgba(255, 255, 255, 0.1);
    color: white;
  }

  /* Grid View */
  .file-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 1.5rem;
    animation: fadeIn 0.4s ease;
  }

  .grid-item {
    background: rgba(0, 0, 0, 0.15);
    border: 1px solid var(--color-border);
    border-radius: 12px;
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .grid-item:hover {
    transform: translateY(-4px);
    background: rgba(99, 102, 241, 0.08);
    border-color: rgba(99, 102, 241, 0.3);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
  }

  .file-preview {
    width: 64px;
    height: 64px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.03);
    display: flex;
    justify-content: center;
    align-items: center;
    margin-bottom: 1rem;
  }

  .file-info h4 {
    font-size: 0.95rem;
    font-weight: 500;
    margin-bottom: 4px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 140px;
  }

  .file-info span {
    font-size: 0.8rem;
    color: var(--color-text-muted);
  }

  /* Progress Bar */
  .upload-progress-container {
    padding: 1rem 1.5rem;
    margin-bottom: 1rem;
    animation: slideDown 0.3s ease;
  }

  .progress-info {
    display: flex;
    justify-content: space-between;
    font-size: 0.9rem;
    margin-bottom: 0.5rem;
  }

  .progress-bar {
    height: 6px;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 4px;
    overflow: hidden;
  }

  .progress-fill {
    height: 100%;
    background: var(--color-primary);
    transition: width 0.2s ease;
  }

  .spinner {
    width: 32px;
    height: 32px;
    border: 3px solid rgba(255, 255, 255, 0.1);
    border-top-color: var(--color-primary);
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  @keyframes slideDown {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .toast {
    position: fixed;
    bottom: 2rem;
    right: 2rem;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0.75rem 1.25rem;
    background: rgba(16, 185, 129, 0.15);
    border: 1px solid rgba(16, 185, 129, 0.3);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border-radius: 10px;
    color: #6ee7b7;
    font-size: 0.9rem;
    z-index: 1000;
    animation: toastIn 0.3s ease, toastOut 0.3s ease 2.7s forwards;
  }

  @keyframes toastIn {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes toastOut {
    from { opacity: 1; transform: translateY(0); }
    to   { opacity: 0; transform: translateY(20px); }
  }
</style>
