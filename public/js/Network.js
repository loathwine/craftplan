export class Network {
  constructor(callbacks) {
    this.ws = null;
    this.cb = callbacks;
    this.myId = null;
    this.name = null;
    this.retryMs = 1000;
    this.closedByUs = false;
  }

  connect(name) {
    this.name = name;
    this.closedByUs = false;
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = this.ws = new WebSocket(`${proto}//${location.host}`);

    ws.onopen = () => {
      ws.send(JSON.stringify({ type: 'join', name }));
    };

    ws.onmessage = (e) => {
      let msg;
      try { msg = JSON.parse(e.data); } catch { return; }
      try { this._dispatch(msg); }
      catch (err) { console.error(`[net] handler for "${msg?.type}" failed:`, err); }
    };

    // The server restarting (or a tunnel hiccup) used to leave the page
    // permanently dead until a manual reload. Retry with backoff; the fresh
    // `welcome` carries the full state, so the game re-syncs in place.
    ws.onclose = () => {
      if (this.ws !== ws) return;
      const retry = !this.closedByUs;
      this.cb.onDisconnect?.(retry);
      if (!retry) return;
      setTimeout(() => { if (!this.closedByUs) this.connect(this.name); }, this.retryMs);
      this.retryMs = Math.min(this.retryMs * 2, 10000);
    };
  }

  close() {
    this.closedByUs = true;
    this.ws?.close();
  }

  _dispatch(msg) {
    switch (msg.type) {
      case 'welcome': {
        const reconnected = this.myId !== null;
        this.myId = msg.id;
        this.retryMs = 1000;
        this.cb.onWelcome?.(msg, reconnected);
        break;
      }
      case 'player_join':
        this.cb.onPlayerJoin?.(msg.player);
        break;
      case 'player_move':
        this.cb.onPlayerMove?.(msg);
        break;
      case 'player_leave':
        this.cb.onPlayerLeave?.(msg.id);
        break;
      case 'chat':
        this.cb.onChat?.(msg);
        break;
      case 'block_update':
        this.cb.onBlockUpdate?.(msg);
        break;
      case 'task_created':
        this.cb.onTaskCreated?.(msg.task);
        break;
      case 'task_updated':
        this.cb.onTaskUpdated?.(msg.task);
        break;
      case 'task_deleted':
        this.cb.onTaskDeleted?.(msg.id);
        break;
      case 'world_reset':
        this.cb.onWorldReset?.();
        break;
    }
  }

  get connected() { return this.ws?.readyState === 1; }

  send(type, data) {
    if (this.ws?.readyState === 1) {
      this.ws.send(JSON.stringify({ type, ...data }));
    }
  }

  sendMove(position, rotation) {
    this.send('move', { position, rotation });
  }

  sendChat(message) {
    this.send('chat', { message });
  }

  sendBlockBreak(x, y, z) {
    this.send('block_break', { x, y, z });
  }

  sendBlockPlace(x, y, z, block) {
    this.send('block_place', { x, y, z, block });
  }

  sendTaskCreate(name, description, size, position) {
    this.send('task_create', { name, description, size, position });
  }

  sendTaskUpdate(id, changes) {
    this.send('task_update', { id, ...changes });
  }

  sendTaskMove(id, position, rotation) {
    this.send('task_move', { id, position, rotation });
  }

  sendTaskDelete(id) {
    this.send('task_delete', { id });
  }
}
