import React, {useEffect, useMemo, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {LayoutDashboard,ChartColumn,Database,BookOpen,Download,Info,ExternalLink} from 'lucide-react';
import data from './data.json';
import './styles.css';
import { chartTypes, formatCount as fmt, national, regional } from './research';
import { Conclusions, Findings, Methodology } from './ResearchSections';
const years = [2020, 2021, 2022, 2023, 2024];
const defaultYear = 2024;
const allRegions = 'All regions';
const navigation = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'compare', label: 'Chart comparison', icon: ChartColumn },
  { id: 'findings', label: 'Findings & Analysis' },
  { id: 'dataset', label: 'Dataset explorer', icon: Database },
  { id: 'about', label: 'Methodology & sources', icon: BookOpen },
  { id: 'conclusions', label: 'Conclusions & limitations' },
];
const regions=[...new Set(regional.map(d=>d.region))].sort();
const dec=n=>Number(n).toFixed(1);const pct=n=>Number(n).toFixed(2)+'%';
function FilterSelect({ id, label, value, options, onChange, wide = false }) {
  return <div className={wide ? 'filter-field filter-field-wide' : 'filter-field'}>
    <label htmlFor={id}>{label}</label>
    <div className="select-control">
      <select id={id} value={value} onChange={event => onChange(event.target.value)}>
        {options.map(option => <option key={option} value={option}>{option}</option>)}
      </select>
    </div>
  </div>;
}

function App() {
  const [tab, setTab] = useState('overview');
  const [year, setYear] = useState(defaultYear);
  const [region, setRegion] = useState(allRegions);
  const [chartIndex, setChartIndex] = useState(0);
  const [comparison, setComparison] = useState('side');
  const [search, setSearch] = useState('');
  const content = useRef(null);
  const previousTab = useRef(tab);

  useEffect(() => {
    if (previousTab.current === tab) return;
    previousTab.current = tab;
    const heading = content.current.querySelector('h2');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus();
    }
  }, [tab]);

  const filtered = useMemo(() => regional
    .filter(d => d.year === year && (region === allRegions || d.region === region))
    .sort((a, b) => b.average_monthly_crime_rate - a.average_monthly_crime_rate), [year, region]);
  const isNational = region === allRegions;
  const overview = isNational ? national.find(d => d.year === year) : filtered[0];
  const rate = isNational
    ? filtered.reduce((sum, row) => sum + row.average_monthly_crime_rate, 0) / filtered.length
    : overview.average_monthly_crime_rate;
  const history = isNational ? national : regional.filter(d => d.region === region);
  const firstYear = years[0];
  const lastYear = years.at(-1);
  const firstCount = history.find(d => d.year === firstYear).total_crime_incidents;
  const lastCount = history.find(d => d.year === lastYear).total_crime_incidents;
  const incidentChange = 100 * (lastCount / firstCount - 1);
  const hasFilters = year !== defaultYear || region !== allRegions;

  const downloadData = () => {
    const header = ['region', 'year', 'is_national_total', 'total_crime_incidents', 'total_crimes_solved', 'crime_solution_efficiency_pct', 'average_monthly_crime_rate'];
    const csv = [header.join(','), ...data.map(d => header.map(k => d[k]).join(','))].join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'crime_analysis_ready.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return <div className="app">
    <a className="skip-link" href="#main-content">Skip to main content</a>
    <aside className="sidebar">
      <div className="brand">
        <div className="brandmark"><ChartColumn size={24} aria-hidden="true"/></div>
        <div><strong>CRIME<span>STATS</span></strong><small>PHILIPPINES · 2020–2024</small></div>
      </div>
      <div className="group-pill">ITD112 · GROUP 5</div>
      <div className="nav-heading">WORKSPACE</div>
      <nav aria-label="Dashboard sections">
        {navigation.map(({ id, label, icon: Icon }) => <button
          key={id} className="nav-btn" aria-current={tab === id ? 'page' : undefined}
          onClick={() => setTab(id)}
        >{Icon && <Icon size={18} aria-hidden="true"/>}{label}</button>)}
      </nav>
      <div className="sidebar-foot">
        <div className="status-dot" aria-hidden="true"/>
        <div><strong>Official aggregated statistics</strong><small>PSA OpenSTAT / PNP-CIRAS</small></div>
      </div>
    </aside>
    <main className="main" id="main-content" tabIndex={-1}>
      <header className="topbar">
        <div>
          <div className="eyebrow">DATA VISUALIZATION CASE STUDY</div>
          <h1>Crime Statistics &amp; Public Safety</h1>
          <p>Regional patterns, trends, and public safety indicators in the Philippines.</p>
        </div>
        <button className="download" onClick={downloadData}><Download size={16} aria-hidden="true"/> Export CSV</button>
      </header>
      <div ref={content}>
        {tab === 'overview' && <>
          <div className="section-head">
            <div>
              <h2>{isNational ? 'National overview' : 'Regional overview'}</h2>
              <p>{isNational ? 'Official PSA indicators • 2020–2024' : region + ' · ' + year}</p>
            </div>
            <div className="filters" role="group" aria-label="Overview filters">
              <FilterSelect id="overview-year" label="Selected year" value={year} options={years} onChange={value => setYear(Number(value))}/>
              <FilterSelect id="overview-region" label="Region" value={region} options={[allRegions, ...regions]} onChange={setRegion} wide/>
              <button className="text-link reset-filters" aria-disabled={!hasFilters} onClick={() => {
                if (!hasFilters) return;
                setYear(defaultYear);
                setRegion(allRegions);
              }}>Reset filters</button>
            </div>
          </div>
          <div className="metrics">
            <Metric label={'Reported incidents · '+year} value={fmt(overview.total_crime_incidents)} note={isNational ? 'National total' : 'Regional total'} icon="▥"/>
            <Metric label={'Crimes solved · '+year} value={fmt(overview.total_crimes_solved)} note={isNational ? 'National total' : 'Regional total'} icon="✓"/>
            <Metric label={'Solution efficiency · '+year} value={pct(overview.crime_solution_efficiency_pct)} note={isNational ? 'National percentage' : 'Regional percentage'} icon="◉"/>
            <Metric label={isNational ? 'Mean regional crime rate' : 'Regional crime rate'} value={dec(rate)} note={'Per 100,000 population · '+year} icon="↗"/>
          </div>
          <div className="insight">
            <Info size={18} aria-hidden="true"/>
            <span>From {firstYear} to {lastYear}, reported incidents in {isNational ? 'the Philippines' : region} changed by <strong>{pct(incidentChange)}</strong> ({fmt(firstCount)} to {fmt(lastCount)}). This is descriptive and does not establish causation. Regional crime rates are not incident counts.</span>
          </div>
          <div className="section-head">
            <div><h2>Visualization gallery</h2><p>Eight principal outputs · 4 Seaborn + 4 R</p></div>
            <button className="text-link" onClick={() => setTab('compare')}>Compare full-size charts →</button>
          </div>
          <div className="gallery">
            {chartTypes.map((chart, index) => <button key={chart.id} className="chart-card" onClick={() => {
              setChartIndex(index);
              setTab('compare');
            }}>
              <div className="thumbnail"><img src={'/charts/python/'+chart.id+'.png'} alt=""/></div>
              <div className="chart-card-text"><strong>{chart.name}</strong><small>{chart.detail}</small></div>
            </button>)}
          </div>
          <section className="panel" aria-labelledby="snapshot-heading">
            <div className="panel-header">
              <h2 id="snapshot-heading">Regional snapshot · {year}</h2>
              <span>Sorted by average monthly crime rate</span>
            </div>
            <MiniTable rows={filtered.slice(0, region === allRegions ? 8 : 1)} labelledBy="snapshot-heading"/>
            {region === allRegions && <button className="text-link table-link" onClick={() => setTab('dataset')}>See all 17 regions →</button>}
          </section>
        </>}
        {tab === 'compare' && <ChartComparison {...{ chartIndex, setChartIndex, comparison, setComparison }}/>}
        {tab === 'findings' && <Findings/>}
        {tab === 'dataset' && <>
          <div className="section-head">
            <div><h2>Dataset explorer</h2><p>90 region-year rows: 85 regional observations + 5 national totals.</p></div>
            <div className="filters">
              <FilterSelect id="dataset-year" label="Year" value={year} options={years} onChange={value => setYear(Number(value))}/>
            </div>
          </div>
          <section className="panel" aria-labelledby="dataset-heading">
            <div className="panel-header">
              <h3 id="dataset-heading">Regional statistics · {year}</h3>
              <div className="search-field">
                <label htmlFor="region-search">Filter by region</label>
                <input type="search" id="region-search" placeholder="Enter a region name" value={search} onChange={e => setSearch(e.target.value)}/>
              </div>
            </div>
            <MiniTable labelledBy="dataset-heading" rows={regional
              .filter(d => d.year === year && d.region.toLowerCase().includes(search.toLowerCase()))
              .sort((a, b) => b.average_monthly_crime_rate - a.average_monthly_crime_rate)}/>
          </section>
          <p className="disclaimer">Figures are from the selected PSA table, accessed through a third-party mirror. Rates are per 100,000 population; efficiency is a percentage. The Philippines national aggregate is excluded from this regional table.</p>
        </>}
        {tab === 'about' && <Methodology/>}
        {tab === 'conclusions' && <Conclusions/>}
      </div>
      <footer>ITD112 · GROUP 5 <span>Philippine Crime Statistics · 2020–2024 · Source: PSA OpenSTAT / PNP-CIRAS</span></footer>
    </main>
  </div>;
}

function ChartComparison({ chartIndex, setChartIndex, comparison, setComparison }) {
  const chart = chartTypes[chartIndex];
  const libraries = {
    python: 'Python · Seaborn',
    r: chart.id === '04_cluster_map' ? 'R · pheatmap' : 'R · ggplot2',
  };

  return <>
    <div className="section-head"><h2>R and Python chart comparison</h2></div>
    <div className="chart-tabs" role="group" aria-label="Chart type">
      {chartTypes.map((item, index) => <button
        key={item.id}
        aria-pressed={chartIndex === index}
        className={chartIndex === index ? 'selected' : ''}
        onClick={() => setChartIndex(index)}
      >{item.name}</button>)}
    </div>
    <div className="question"><strong>Research question</strong><span>{chart.question}</span></div>
    <div className="compare-controls">
      <div className="toggle" role="group" aria-label="Chart layout">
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
            <a href={image} target="_blank" rel="noreferrer" aria-label={'Open ' + chart.name + ' · ' + library + ' (new tab)'}><ExternalLink size={16} aria-hidden="true"/> Open image</a>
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

function Metric({ label, value, note, icon }) {
  return <div className="metric">
    <div className="metric-head"><span>{label}</span><span className="metric-icon" aria-hidden="true">{icon}</span></div>
    <strong>{value}</strong>
    <small>{note}</small>
  </div>;
}

function MiniTable({ rows, labelledBy }) {
  return <>
    <div role="region" className="table-wrap" aria-labelledby={labelledBy} tabIndex={0}>
      <table aria-labelledby={labelledBy}>
        <thead><tr>
          <th scope="col">Region</th>
          <th scope="col">Crime incidents</th>
          <th scope="col">Crimes solved</th>
          <th scope="col">Solution efficiency</th>
          <th scope="col" aria-sort="descending">Avg. monthly crime rate</th>
        </tr></thead>
        <tbody>{rows.map(d => <tr key={d.region+'-'+d.year}>
          <th scope="row">{d.region}</th>
          <td>{fmt(d.total_crime_incidents)}</td>
          <td>{fmt(d.total_crimes_solved)}</td>
          <td>{pct(d.crime_solution_efficiency_pct)}</td>
          <td>{dec(d.average_monthly_crime_rate)}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <div role="status">{!rows.length && <p className="empty">No matching regions. Try a different name or clear the search.</p>}</div>
  </>;
}

createRoot(document.getElementById('root')).render(<App/>);
