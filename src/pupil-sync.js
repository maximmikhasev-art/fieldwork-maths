// Only the current pupil's private pass can address their online copy. A remote
// revision is accepted together with its validated, canonical progress snapshot.
export function createPupilSync({client, pass, name, read, apply, normalise, metadata, acknowledge, report}) {
  let busy = null, queued = false, timer, conflict = null, choices = null, ended = false;
  const publish = (phase, message) => { if (!ended) report(phase, message); };

  function checked(remote) {
    if (!remote) return null;
    if (remote.data.name !== name) throw new Error('The online pupil details differ. Check your pupil pass.');
    return {revision:remote.revision, base:normalise(remote.data.state)};
  }
  function saved(revision, base) {
    acknowledge({revision,base});
    if (base !== read()) { queued = true; return; }
    publish('saved','Saved online and ready on your other devices.');
  }
  function showConflict(online) {
    conflict = online;
    publish('conflict','Two devices have different progress. Choose which copy to use.');
  }
  async function step() {
    const meta = metadata();
    publish('working','Checking your online save…');
    const online = checked(await client.load(pass));
    if (ended) return;
    const current = read();
    const now = metadata();
    if (now.revision !== meta.revision || now.base !== meta.base) {
      // Another tab updated the same pupil while we awaited the network.
      queued = true; return;
    }
    if ((!online && meta.revision > 0) || (online && online.revision < meta.revision)) {
      throw new Error('Your previous online save is unavailable. Keep your copy on this device.');
    }
    if (online && online.base === current) {
      conflict = choices = null; saved(online.revision, current); return;
    }
    const choice = choices;
    choices = null;
    if (online && (online.revision !== meta.revision || online.base !== meta.base)) {
      if ((choice && choice.revision === online.revision && choice.action === 'online') || (current === meta.base && !choice)) {
        apply(online.base);
        conflict = null; saved(online.revision,online.base); return;
      }
      if (!choice || choice.revision !== online.revision || choice.action !== 'device') { showConflict(online); return; }
    }
    const version = await client.save(pass, online?.revision || 0, {name,state:JSON.parse(current)});
    if (ended) return;
    conflict = null; saved(version.revision,current);
  }
  async function cycle() {
    let retries=0;
    do {
      queued = false;
      try { await step(); }
      catch (error) {
        if (ended) return;
        if (error.code === 'conflict' && retries++ < 2) {
          choices = null;
          // A concurrent write won the comparison. Read again before choosing.
          queued = true; continue;
        }
        queued = false;
        publish('error', error.code === 'network' ? 'Online save is waiting for a connection.' :
          error.code === 'rate' ? 'Online saving is busy. Try again shortly.' :
          error.code === 'conflict' ? 'Another device is still saving. Try checking the online save again.' :
          error.code === 'invalid' ? 'The online save could not be read. Keep your device copy and try again.' :
          error.code === 'unavailable' ? 'Online saving is unavailable. You can check again from My profile.' :
          error.code === 'too-large' ? 'This profile is too large to save online. Export a backup.' :
          error.message || 'Online saving is unavailable. Your device copy is still here.');
      }
    } while (queued && !ended && !conflict);
  }
  function refresh() {
    clearTimeout(timer);
    if (ended || !client) return Promise.resolve();
    if (busy) { queued = true; return busy; }
    busy = cycle().finally(()=>{busy=null;});
    return busy;
  }
  return {
    refresh,
    changed() {
      if (!client || ended || conflict) return;
      publish('pending','Changes are waiting to save online.');
      clearTimeout(timer); timer = setTimeout(refresh,900);
    },
    resolve(action) {
      if (!conflict || !['device','online'].includes(action)) return Promise.resolve();
      choices = {action,revision:conflict.revision};
      return refresh();
    },
    stop() { ended=true; clearTimeout(timer); }
  };
}
