import React from 'react';
import { chartTypes, comparisonAnswer, conclusion, findings, limitations, national, regional, workflow } from './research';

export function Findings() {
  return <div className="content-col research">
    <section className="panel prose">
      <h2>Findings &amp; Analysis</h2>
      <h3>Key findings</h3>
      <ul>{findings.map(finding => <li key={finding}>{finding}</li>)}</ul>
      <p>The pooled association does not establish causation. Cluster branches indicate statistical similarity and cannot locate geographical hotspots.</p>
    </section>
    <section className="panel prose">
      <h2>Visualization interpretations</h2>
      {chartTypes.map(chart => <div key={chart.id}>
        <h3>{chart.name}</h3>
        <p>{chart.interpretation} {chart.limit}</p>
      </div>)}
    </section>
    <section className="panel prose">
      <h2>Answers to the research questions</h2>
      <ol className="research-answers">
        {[chartTypes[1], chartTypes[0], chartTypes[2], chartTypes[3]].map(chart =>
          <li key={chart.id}><strong>{chart.question}</strong><p>{chart.interpretation}</p></li>
        )}
        <li><strong>How do ggplot2 and Seaborn compare in terms of implementation, visual presentation, and readability?</strong><p>{comparisonAnswer}</p></li>
      </ol>
    </section>
  </div>;
}

export function Methodology() {
  const entries = new Set(regional.map(row => row.region)).size;
  const observations = regional.length + national.length;
  return <div className="content-col research">
    <section className="panel prose">
      <h2>Research methodology</h2>
      <p><strong>Study title</strong> — Crime Trends, Regional Patterns, and Public Safety Indicators in the Philippines: A Comparative Visualization Using ggplot2 and Seaborn</p>
      <ol>{workflow.map(step => <li key={step}>{step}</li>)}</ol>
    </section>
    <section className="panel prose">
      <h2>Dataset and sources</h2>
      <dl className="research-details">
        <dt>Coverage</dt><dd>Philippines, 2020–2024. {entries} regions and one national total.</dd>
        <dt>Original extract</dt><dd>360 region-year-indicator records.</dd>
        <dt>Analysis-ready data</dt><dd>{observations} region-year observations, including {national.length} national totals.</dd>
        <dt>Regional charts</dt><dd>{regional.length} region-year observations after excluding the national aggregate. The cluster maps summarize these as {entries} regional profiles.</dd>
        <dt>Indicators</dt><dd>Total crime incidents, total crimes solved, crime solution efficiency (%), and average monthly crime rate (per 100,000 population).</dd>
      </dl>
      <p>These are aggregated administrative statistics. Each region contributes five repeated annual observations, so the pooled rows are not independent regional samples.</p>
      <p>Source data: PSA OpenSTAT, Table 17.4, derived from PNP-CIRAS. <a href="https://openstat.psa.gov.ph/PXWeb/pxweb/en/DB/DB__3S__C17/0041H2BAMC0.px" target="_blank" rel="noreferrer">Official PSA table</a></p>
    </section>
  </div>;
}

export function Conclusions() {
  return <div className="content-col research">
    <section className="panel prose">
      <h2>Conclusions &amp; limitations</h2>
      <p>{conclusion}</p>
      <h3>Study limitations</h3>
      <ul>{limitations.map(limitation => <li key={limitation}>{limitation}</li>)}</ul>
    </section>
  </div>;
}
