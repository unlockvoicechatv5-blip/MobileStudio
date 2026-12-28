import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import * as THREE from 'three';
import { buildStarterExperience } from './ai-builder.js';
import { useEditorHistory } from './editor-history.js';
import './style.css';

const starter = () => [
  { id: 'part-1', name: 'Baseplate', type: 'Plane', position: [0, -0.55, 0], scale: [12, .2, 12], color: '#9aa6b2' },
  { id: 'part-2', name: 'Part', type: 'Box', position: [0, .2, 0], scale: [1, 1, 1], color: '#6d8cff' }
];

function Viewport({ objects, selected, onSelect, playing }) {
  const host = useRef(null);
  const api = useRef(null);
  const objectsRef = useRef(objects);
  const selectRef = useRef(onSelect);
  useEffect(() => { objectsRef.current = objects; }, [objects]);
  useEffect(() => { selectRef.current = onSelect; }, [onSelect]);

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#eaf0f7');
    const camera = new THREE.PerspectiveCamera(55, 1, .1, 1000);
    camera.position.set(8, 7, 10);
    camera.lookAt(0, 0, 0);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    node.appendChild(renderer.domElement);
    const hemi = new THREE.HemisphereLight(0xffffff, 0x8090a0, 2.1);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffffff, 2.4);
    sun.position.set(5, 10, 4); sun.castShadow = true; scene.add(sun);
    const grid = new THREE.GridHelper(30, 30, 0xaab7c5, 0xd0d9e3);
    scene.add(grid);
    const group = new THREE.Group(); scene.add(group);
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let dragging = false, lastX = 0, lastY = 0, yaw = .65, pitch = .48, distance = 14;
    const rebuild = () => {
      while (group.children.length) {
        const child = group.children.pop();
        child.geometry?.dispose(); child.material?.dispose();
      }
      objectsRef.current.forEach(item => {
        const geometry = item.type === 'Sphere' ? new THREE.SphereGeometry(.5, 24, 16)
          : item.type === 'Cylinder' ? new THREE.CylinderGeometry(.5, .5, 1, 24)
          : new THREE.BoxGeometry(1, 1, 1);
        const material = new THREE.MeshStandardMaterial({ color: item.color || '#6d8cff', roughness: .7 });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(...item.position); mesh.scale.set(...item.scale);
        mesh.castShadow = true; mesh.receiveShadow = true; mesh.userData.objectId = item.id;
        group.add(mesh);
      });
    };
    const resize = () => {
      const w = Math.max(1, node.clientWidth), h = Math.max(1, node.clientHeight);
      camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
    };
    const orbit = () => {
      camera.position.set(Math.sin(yaw) * Math.cos(pitch) * distance, Math.sin(pitch) * distance, Math.cos(yaw) * Math.cos(pitch) * distance);
      camera.lookAt(0, 0, 0);
    };
    const down = e => { dragging = true; lastX = e.clientX; lastY = e.clientY; renderer.domElement.setPointerCapture(e.pointerId); };
    const move = e => { if (!dragging) return; yaw -= (e.clientX-lastX)*.008; pitch = Math.max(-.1, Math.min(1.35, pitch+(e.clientY-lastY)*.008)); lastX=e.clientX; lastY=e.clientY; orbit(); };
    const up = () => { dragging = false; };
    const click = e => {
      if (Math.abs(e.clientX-lastX)+Math.abs(e.clientY-lastY)>4) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX-rect.left)/rect.width)*2-1;
      pointer.y = -((e.clientY-rect.top)/rect.height)*2+1;
      raycaster.setFromCamera(pointer,camera);
      const hit = raycaster.intersectObjects(group.children)[0];
      selectRef.current(hit ? hit.object.userData.objectId : null);
    };
    const wheel = e => { distance = Math.max(3, Math.min(35, distance + e.deltaY*.012)); orbit(); };
    renderer.domElement.addEventListener('pointerdown', down);
    renderer.domElement.addEventListener('pointermove', move);
    renderer.domElement.addEventListener('pointerup', up);
    renderer.domElement.addEventListener('pointercancel', up);
    renderer.domElement.addEventListener('click', click);
    renderer.domElement.addEventListener('wheel', wheel, { passive: true });
    const observer = new ResizeObserver(resize); observer.observe(node); resize(); orbit(); rebuild();
    let frame;
    const animate = () => { frame = requestAnimationFrame(animate); renderer.render(scene,camera); };
    animate();
    api.current = { rebuild };
    return () => {
      cancelAnimationFrame(frame); observer.disconnect();
      renderer.domElement.removeEventListener('pointerdown',down);
      renderer.domElement.removeEventListener('pointermove',move);
      renderer.domElement.removeEventListener('pointerup',up);
      renderer.domElement.removeEventListener('pointercancel',up);
      renderer.domElement.removeEventListener('click',click);
      renderer.domElement.removeEventListener('wheel',wheel);
      renderer.dispose(); node.removeChild(renderer.domElement);
    };
  }, []);
  useEffect(() => { api.current?.rebuild(); }, [objects]);
  return <div className="viewport" ref={host}><div className="viewport-hint">Drag to orbit · Scroll or pinch to zoom · Tap an object to select</div>{playing && <div className="play-indicator">● PLAY TEST</div>}</div>;
}

function App() {
  const [initialProject] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('mobilestudio-autosave') || 'null');
      return saved?.format === 'MobileStudioProject' && Array.isArray(saved.objects) ? saved : null;
    } catch { return null; }
  });
  const { value: objects, setValue: setObjects, undo, redo, canUndo, canRedo } = useEditorHistory(initialProject?.objects || starter());
  const [selected, setSelected] = useState(initialProject?.selected || 'part-2');
  const [tab, setTab] = useState('explorer');
  const [playing, setPlaying] = useState(false);
  const [script, setScript] = useState(initialProject?.script || '-- MobileStudio Luau editor\n-- Scripts run in the future runtime.\n\nprint("Hello, MobileStudio!")');
  const [projectName, setProjectName] = useState(initialProject?.name || 'My First Experience');
  const [notice, setNotice] = useState('Ready');
  const [builderPrompt, setBuilderPrompt] = useState('Create a bright beginner obstacle course with checkpoints and a finish area');
  const [builderGenre, setBuilderGenre] = useState('obby');
  const current = objects.find(o => o.id === selected) || null;
  useEffect(() => {
    try {
      localStorage.setItem('mobilestudio-autosave', JSON.stringify({ format: 'MobileStudioProject', version: 1, name: projectName, objects, script, selected }));
    } catch { setNotice('Autosave unavailable · export your project'); }
  }, [objects, script, projectName, selected]);
  const duplicate = () => {
    if (!current) return;
    const copy = { ...current, id: crypto.randomUUID(), name: current.name + ' Copy', position: [current.position[0] + 1.5, current.position[1], current.position[2] + 1.5] };
    setObjects(list => [...list, copy]); setSelected(copy.id); setTab('properties'); setNotice('Object duplicated');
  };
  const update = (key, value) => setObjects(list => list.map(o => o.id === selected ? { ...o, [key]: value } : o));
  const addObject = type => {
    const count = objects.filter(o => o.type === type).length + 1;
    const item = { id: crypto.randomUUID(), name: type === 'Box' ? 'Part' : type, type, position: [0, .5, 0], scale: [1,1,1], color: type === 'Box' ? '#6d8cff' : '#f0a64a' };
    setObjects(list => [...list,item]); setSelected(item.id); setTab('properties'); setNotice(type + ' added');
  };
  const save = () => {
    const data = { format: 'MobileStudioProject', version: 1, name: projectName, objects, script };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    const a = document.createElement('a'); a.href=url; a.download=projectName.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.msp.json'; a.click(); URL.revokeObjectURL(url); setNotice('Project exported');
  };
  const load = e => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { try { const data=JSON.parse(reader.result); if(data.format!=='MobileStudioProject'||!Array.isArray(data.objects)) throw new Error('Invalid project'); setObjects(data.objects); setProjectName(data.name||'Imported project'); setScript(data.script||''); setSelected(data.objects[0]?.id||null); setNotice('Project loaded'); } catch { setNotice('Could not open this project file'); } };
    reader.readAsText(file); e.target.value='';
  };
  const remove = () => { if (!current) return; setObjects(list=>list.filter(o=>o.id!==selected)); setSelected(null); setNotice('Object deleted'); };
  const generateStarter = () => { const result = buildStarterExperience(builderPrompt, builderGenre); setProjectName(result.name); setObjects(result.objects); setScript(result.script); setSelected(result.objects[0]?.id || null); setTab('explorer'); setNotice('Starter scene generated · script is a draft'); };
  return <main className="app-shell">
    <header className="topbar">
      <div className="brand"><div className="brand-mark">M</div><div><b>MobileStudio</b><small>Game Creator</small></div></div>
      <input className="project-name" aria-label="Project name" value={projectName} onChange={e=>setProjectName(e.target.value)} />
      <div className="top-actions"><button className="quiet" onClick={undo} disabled={!canUndo} title="Undo last edit">↶ Undo</button><button className="quiet" onClick={redo} disabled={!canRedo} title="Redo edit">↷ Redo</button><button className="quiet" onClick={save}>Export project</button><label className="quiet file-button">Open project<input type="file" accept=".json,.msp.json,application/json" onChange={load}/></label><button className={playing?'stop':'run'} onClick={()=>setPlaying(v=>!v)}>{playing?'■ Stop':'▶ Play'}</button></div>
    </header>
    <div className="workspace">
      <aside className="left-panel">
        <div className="panel-heading"><span>CREATE</span></div>
        <div className="create-grid">
          <button onClick={()=>addObject('Box')}><span className="shape cube"></span>Part</button>
          <button onClick={()=>addObject('Sphere')}><span className="shape sphere"></span>Sphere</button>
          <button onClick={()=>addObject('Cylinder')}><span className="shape cylinder"></span>Cylinder</button>
        </div>
        <div className="panel-tabs"><button className={tab==='explorer'?'active':''} onClick={()=>setTab('explorer')}>Explorer</button><button className={tab==='properties'?'active':''} onClick={()=>setTab('properties')}>Properties</button><button className={tab==='script'?'active':''} onClick={()=>setTab('script')}>Script</button><button className={tab==='builder'?'active':''} onClick={()=>setTab('builder')}>Builder</button></div>
        {tab==='explorer' && <div className="object-list"><div className="tree-root">▾ Workspace</div>{objects.map(o=><button key={o.id} className={'tree-item '+(selected===o.id?'selected':'')} onClick={()=>{setSelected(o.id);setTab('properties')}}><span className="tree-icon">◇</span>{o.name}<small>{o.type}</small></button>)}</div>}
        {tab==='properties' && <div className="properties">
          {current ? <><div className="property-title">{current.name}</div><label>Name<input value={current.name} onChange={e=>update('name',e.target.value)}/></label><label>Type<input value={current.type} disabled/></label>
          {['position','scale'].map(key=><div className="vector-field" key={key}><span>{key==='position'?'Position':'Scale'}</span><div>{current[key].map((v,i)=><label key={i}><small>{['X','Y','Z'][i]}</small><input type="number" step=".1" value={v} onChange={e=>update(key,current[key].map((n,j)=>i===j?Number(e.target.value):n))}/></label>)}</div></div>)}
          <label>Color<input type="color" value={current.color} onChange={e=>update('color',e.target.value)}/></label><div className="object-actions"><button className="quiet" onClick={duplicate}>Duplicate</button><button className="danger" onClick={remove}>Delete object</button></div></> : <p className="empty">Select an object to edit its properties.</p>}
        </div>}
        {tab==='script' && <div className="script-panel"><p className="script-note">Luau script workspace · editor preview</p><textarea spellCheck="false" value={script} onChange={e=>setScript(e.target.value)} aria-label="Luau script editor"/><p className="script-note">Script execution is not connected yet. Your edits are saved locally on this device.</p></div>}
        {tab==='builder' && <div className="script-panel builder-panel"><p className="script-note">PROMPT-BASED STARTER BUILDER</p><label>Describe your game<textarea rows="5" value={builderPrompt} onChange={e=>setBuilderPrompt(e.target.value)} placeholder="Describe the world you want to create" /></label><label>Starter type<select value={builderGenre} onChange={e=>setBuilderGenre(e.target.value)}><option value="obby">Obstacle course</option><option value="simulator">Simulator</option><option value="tycoon">Tycoon</option></select></label><button className="run builder-generate" onClick={generateStarter}>Generate starter scene</button><p className="script-note">Creates editable 3D starter objects and a Luau script draft. This is a template generator, not a connected AI model or Roblox runtime yet.</p></div>}
      </aside>
      <section className="center-panel"><div className="toolbar"><div><b>3D Viewport</b><span className="crumb">Workspace / Scene</span></div><div className="toolbar-right"><span className="status-dot"></span> {notice}</div></div><Viewport objects={objects} selected={selected} onSelect={setSelected} playing={playing}/><div className="bottom-bar"><span>MobileStudio · Scene Editor</span><span>{objects.length} objects</span><span>Autosave: on-device</span></div></section>
      <aside className="right-panel"><div className="panel-heading"><span>QUICK START</span></div><div className="help-card"><div className="help-icon">✦</div><b>Build your world</b><p>Add 3D parts, select them in Explorer, then adjust position, size and color in Properties.</p></div><div className="help-card"><b>Camera controls</b><p>Drag the viewport to orbit around your scene. Scroll to zoom. Tap a 3D object to select it.</p></div><div className="help-card"><b>Project files</b><p>Export your scene and script as a JSON project file. Use Open project to continue editing it.</p></div><div className="coming-card"><span>PREVIEW LIMITATIONS</span><b>Real AI · Luau runtime · Roblox publishing</b><p>The Builder currently generates starter templates. Full engine and secure account integration still need implementation.</p></div></aside>
    </div>
    <footer className="mobile-status"><span>● {notice}</span><span>MobileStudio Preview 0.1.0</span></footer>
  </main>;
}

createRoot(document.getElementById('root')).render(<App />);