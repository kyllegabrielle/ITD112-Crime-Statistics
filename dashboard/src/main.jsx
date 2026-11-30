import React, {useMemo,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {LayoutDashboard,ChartColumn,Database,BookOpen,Download,Info,ExternalLink} from 'lucide-react';
import data from './data.json';
import './styles.css';
import { chartTypes, formatCount as fmt, national, nationalChange, regional } from './research';
import { Conclusions, Findings, Methodology } from './ResearchSections';
const years=[2020,2021,2022,2023,2024];
const regions=[...new Set(regional.map(d=>d.region))].sort();
const dec=n=>Number(n).toFixed(1);const pct=n=>Number(n).toFixed(2)+'%';
function App(){const [tab,setTab]=useState('overview'),[year,setYear]=useState(2024),[region,setRegion]=useState('All regions'),[chartIndex,setChartIndex]=useState(0),[comparison,setComparison]=useState('side'),[search,setSearch]=useState('');
 const filtered=useMemo(()=>regional.filter(d=>d.year===year&& (region==='All regions'||d.region===region)).sort((a,b)=>b.average_monthly_crime_rate-a.average_monthly_crime_rate),[year,region]);
 const nat=national.find(d=>d.year===year);const rate=filtered.reduce((a,d)=>a+d.average_monthly_crime_rate,0)/(filtered.length||1);
 const downloadData=()=>{const header=['region','year','is_national_total','total_crime_incidents','total_crimes_solved','crime_solution_efficiency_pct','average_monthly_crime_rate']; const csv=[header.join(','),...data.map(d=>header.map(k=>d[k]).join(','))].join('\n');const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='crime_analysis_ready.csv';a.click();URL.revokeObjectURL(a.href)};
 return <div className="app"><aside className="sidebar"><div className="brand"><div className="brandmark"><ChartColumn size={24}/></div><div><strong>CRIME<span>STATS</span></strong><small>PHILIPPINES · 2020–2024</small></div></div><div className="group-pill">ITD112 · GROUP 5</div><div className="nav-heading">WORKSPACE</div><nav>{[{id:'overview',label:'Overview',icon:LayoutDashboard},{id:'compare',label:'Chart comparison',icon:ChartColumn},{id:'findings',label:'Findings & Analysis'},{id:'dataset',label:'Dataset explorer',icon:Database},{id:'about',label:'Methodology & sources',icon:BookOpen},{id:'conclusions',label:'Conclusions & limitations'}].map(n=><button key={n.id} className={'nav-btn '+(tab===n.id?'active':'')} aria-current={tab===n.id?'page':undefined} onClick={()=>setTab(n.id)}>{n.icon&&<n.icon size={18}/>}{n.label}</button>)}</nav><div className="sidebar-foot"><div className="status-dot"></div><div><strong>Official aggregated statistics</strong><small>PSA OpenSTAT / PNP-CIRAS</small></div></div></aside><main className="main"><header className="topbar"><div><div className="eyebrow">DATA VISUALIZATION CASE STUDY</div><h1>Crime Statistics & Public Safety</h1><p>Regional patterns, trends, and public safety indicators in the Philippines.</p></div><button className="download" onClick={downloadData}><Download size={16}/> Export CSV</button></header>
 {tab==='overview'&&<><div className="section-head"><div><h2>National overview</h2><p>Official PSA indicators • 2020–2024</p></div><div className="filters"><label>Selected year <select value={year} onChange={e=>setYear(+e.target.value)}>{years.map(y=><option key={y}>{y}</option>)}</select></label><label>Region <select value={region} onChange={e=>setRegion(e.target.value)}><option>All regions</option>{regions.map(r=><option key={r}>{r}</option>)}</select></label></div></div><div className="metrics"><Metric label={'Reported incidents · '+year} value={fmt(nat.total_crime_incidents)} note="National total" icon="▥"/><Metric label={'Crimes solved · '+year} value={fmt(nat.total_crimes_solved)} note="National total" icon="✓"/><Metric label={'Solution efficiency · '+year} value={pct(nat.crime_solution_efficiency_pct)} note="National percentage" icon="◉"/><Metric label={region==='All regions'?'Mean regional crime rate':'Regional crime rate'} value={dec(rate)} note={'Per 100,000 population · '+year} icon="↗"/></div><div className="insight"><Info size={18}/><span>From 2020 to 2024, the national reported incident total changed by <strong>{nationalChange.toFixed(2)}%</strong> ({fmt(national[0].total_crime_incidents)} to {fmt(national.at(-1).total_crime_incidents)}). This is descriptive and does not establish causation. Regional crime rates are not incident counts.</span></div><div className="section-head lower"><div><h2>Visualization gallery</h2><p>Eight principal outputs · 4 Seaborn + 4 R</p></div><button className="text-link" onClick={()=>setTab('compare')}>Compare full-size charts →</button></div><div className="gallery">{chartTypes.map((c,i)=><button key={c.id} className="chart-card" onClick={()=>{setChartIndex(i);setTab('compare')}}><div className="thumbnail"><img src={'/charts/python/'+c.id+'.png'} alt={c.name}/></div><div className="chart-card-text"><strong>{c.name}</strong><small>{c.detail}</small></div></button>)}</div><section className="panel"><div className="panel-header"><h2>Regional snapshot · {year}</h2><span>Sorted by average monthly crime rate</span></div><MiniTable rows={filtered.slice(0,region==='All regions'?8:1)}/>{region==='All regions'&&<button className="text-link table-link" onClick={()=>setTab('dataset')}>See all 17 regions →</button>}</section></>}
 {tab==='compare'&&<ChartComparison chartIndex={chartIndex} setChartIndex={setChartIndex} comparison={comparison} setComparison={setComparison}/>}
 {tab==='findings'&&<Findings/>}
 {tab==='dataset'&&<><div className="section-head"><div><h2>Dataset explorer</h2><p>90 region-year rows: 85 regional observations + 5 national totals.</p></div><div className="filters"><label>Year <select value={year} onChange={e=>setYear(+e.target.value)}>{years.map(y=><option key={y}>{y}</option>)}</select></label></div></div><div className="panel"><div className="panel-header"><h3>Regional statistics · {year}</h3><input className="search" placeholder="Filter region..." value={search} onChange={e=>setSearch(e.target.value)}/></div><MiniTable rows={regional.filter(d=>d.year===year&&d.region.toLowerCase().includes(search.toLowerCase())).sort((a,b)=>b.average_monthly_crime_rate-a.average_monthly_crime_rate)} /></div><p className="disclaimer">Figures are from the selected PSA table, accessed through a third-party mirror. Rates are per 100,000 population; efficiency is a percentage. The Philippines national aggregate is excluded from this regional table.</p></>}
 {tab==='about'&&<Methodology/>}
 {tab==='conclusions'&&<Conclusions/>}
 <footer>ITD112 · GROUP 5 <span>Philippine Crime Statistics · 2020–2024 · Source: PSA OpenSTAT / PNP-CIRAS</span></footer></main></div>}
function ChartComparison({ chartIndex, setChartIndex, comparison, setComparison }) {
  const chart = chartTypes[chartIndex];
  const libraries = {
    python: 'Python · Seaborn',
    r: chart.id === '04_cluster_map' ? 'R · pheatmap' : 'R · ggplot2',
  };

  return <>
    <div className="section-head"><h2>R and Python chart comparison</h2></div>
    <div className="chart-tabs">
      {chartTypes.map((item, index) => <button
        key={item.id}
        aria-pressed={chartIndex === index}
        className={chartIndex === index ? 'selected' : ''}
        onClick={() => setChartIndex(index)}
      >{item.name}</button>)}
    </div>
    <div className="question"><strong>Research question</strong><span>{chart.question}</span></div>
    <div className="compare-controls">
      <div className="toggle">
        {[['side', 'Side by side'], ['stack', 'Stacked']].map(([mode, label]) => <button
          key={mode}
          aria-pressed={comparison === mode}
          className={comparison === mode ? 'selected' : ''}
          onClick={() => setComparison(mode)}
        >{label}</button>)}
      </div>
      <span>Click a chart to open the original image</span>
    </div>
    <div className={'compare-grid ' + (comparison === 'stack' ? 'stacked' : '')}>
      {Object.entries(libraries).map(([language, library]) => {
        const image = '/charts/' + language + '/' + chart.id + '.png';
        return <figure className="panel chart-full" key={language}>
          <div className="panel-header">
            <div><h3>{chart.name}</h3><span>{library}</span></div>
            <a href={image} target="_blank" rel="noreferrer"><ExternalLink size={16}/> Open image</a>
          </div>
          <a href={image} target="_blank" rel="noreferrer"><img src={image} alt={chart.name + ' generated with ' + library}/></a>
          <figcaption>{chart.detail}</figcaption>
        </figure>;
      })}
    </div>
    <section className="panel prose research">
      <h2>Reading the paired charts</h2>
      <p>{chart.interpretation}</p>
      <p><strong>Limitations.</strong> {chart.limit}</p>
      <h3>Implementation and code structure</h3>
      <p>{chart.implementation}</p>
      <h3>Formatting, customization, and readability</h3>
      <p>{chart.presentation}</p>
    </section>
  </>;
}

function Metric({label,value,note,icon}){return <div className="metric"><div className="metric-head"><span>{label}</span><span className="metric-icon">{icon}</span></div><strong>{value}</strong><small>{note}</small></div>}
function MiniTable({rows}){return <div className="table-wrap"><table><thead><tr><th>Region</th><th>Crime incidents</th><th>Crimes solved</th><th>Solution efficiency</th><th>Avg. monthly crime rate</th></tr></thead><tbody>{rows.map(d=><tr key={d.region+'-'+d.year}><td>{d.region}</td><td>{fmt(d.total_crime_incidents)}</td><td>{fmt(d.total_crimes_solved)}</td><td>{pct(d.crime_solution_efficiency_pct)}</td><td>{dec(d.average_monthly_crime_rate)}</td></tr>)}</tbody></table>{!rows.length&&<p className="empty">No matching regions.</p>}</div>}

createRoot(document.getElementById('root')).render(<App/>);
