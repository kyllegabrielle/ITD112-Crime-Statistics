import React from 'react';
import { chartTypes, comparisonAnswer, conclusion, findings, limitations, national, regional, workflow } from './research';

export function Findings() {
  return <div className="content-col research">
    <section className="panel prose">
      <h2>Findings &amp; Analysis</h2>
      <h3>Key findings</h3>
      <ul>{findings.map(finding => <li key={finding}>{finding}</li>)}</ul>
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
          <li key={chart.id}><strong>{chart.question}</strong><p>{chart.answer}</p></li>
        )}
        <li><strong>How did we build the charts in R and Python, and what differences can readers see?</strong><p>{comparisonAnswer}</p></li>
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
        <dt>Coverage</dt><dd>{entries} Philippine regions and the national totals for 2020–2024.</dd>
        <dt>Original extract</dt><dd>360 records, with one indicator per record.</dd>
        <dt>Data used</dt><dd>{observations} rows after combining the indicators, including {national.length} national totals.</dd>
        <dt>Regional charts</dt><dd>{regional.length} rows covering one region and one year each. The cluster maps combine the five years into one profile for each of the {entries} regions.</dd>
        <dt>Indicators</dt><dd>Reported crime incidents, crimes solved, crime solution efficiency (%), and average monthly crime rate (per 100,000 people).</dd>
      </dl>
      <p>Each region appears once per year. The 85 regional rows therefore represent repeated measurements of 17 regions.</p>
      <p>The original figures come from PSA OpenSTAT Table 17.4. <a href="https://openstat.psa.gov.ph/PXWeb/pxweb/en/DB/DB__3S__C17/0041H2BAMC0.px" target="_blank" rel="noreferrer">Official PSA table</a></p>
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
