import data from './data.json';

export const regional = data.filter(row => !row.is_national_total);
export const national = data.filter(row => row.is_national_total).sort((a, b) => a.year - b.year);
export const formatCount = value => value.toLocaleString('en-US');
export const nationalChange = 100 * (national.at(-1).total_crime_incidents / national[0].total_crime_incidents - 1);

const rate = row => row.average_monthly_crime_rate;
const efficiency = row => row.crime_solution_efficiency_pct;
const mean = measure => regional.reduce((sum, row) => sum + measure(row), 0) / regional.length;
const meanRate = mean(rate);
const meanEfficiency = mean(efficiency);
const sums = regional.reduce(({ cross, rates, efficiencies }, row) => {
  const x = rate(row) - meanRate;
  const y = efficiency(row) - meanEfficiency;
  return { cross: cross + x * y, rates: rates + x ** 2, efficiencies: efficiencies + y ** 2 };
}, { cross: 0, rates: 0, efficiencies: 0 });
const correlation = (sums.cross / Math.sqrt(sums.rates * sums.efficiencies)).toFixed(3);
const byRate = [...regional].sort((a, b) => rate(a) - rate(b));
const describeRate = row => `${row.region} in ${row.year} (${rate(row).toFixed(2)})`;
const highEfficiency = regional.filter(row => efficiency(row) >= 75).length;
const annualTotals = national.map(row => `${formatCount(row.total_crime_incidents)} in ${row.year}`);
const nationalFinding = `National reported incidents fell from ${annualTotals[0]} to ${annualTotals.at(-1)}, a decrease of ${Math.abs(nationalChange).toFixed(2)}%.`;

export const chartTypes = [
  {
    id: '01_scatterplot',
    name: 'Scatterplot',
    detail: 'Average monthly crime rate (per 100,000 population), crime solution efficiency (%), and year',
    question: 'What relationship exists between average monthly crime rates and crime solution efficiency across Philippine regions?',
    interpretation: `Each point represents a region in one year. The cloud generally rises with considerable spread, especially at lower rates. ${highEfficiency} of ${regional.length} observations have efficiency of at least 75%, and pooled Pearson r is ${correlation}.`,
    limit: 'Pooling five observations per region mixes within-region changes and differences between regions. The association is descriptive and does not establish causation.',
    implementation: 'ggplot2 maps year as a factor in aes() and draws points with geom_point(). Seaborn maps year with hue in scatterplot(), then Matplotlib sets the labels and positions the legend.',
    presentation: 'R uses discrete hues and a minimal grid. Python uses a viridis palette and white point outlines. The discrete hues help distinguish years, while the outlines help separate overlapping marks. Both plots still have some overlap.',
  },
  {
    id: '02_line_plot',
    name: 'Line plot',
    detail: 'Year and national reported crime incidents (count)',
    question: 'What trends and fluctuations can be observed in reported crime incidents in the Philippines from 2020 to 2024?',
    interpretation: `National incidents fell to ${annualTotals[1]}, rose to ${annualTotals[2]} and then ${annualTotals[3]}, and fell again to ${annualTotals[4]}. ${nationalFinding}`,
    limit: 'The vertical axis starts at 350,000, which emphasizes the year-to-year changes. The series contains five annual totals.',
    implementation: 'ggplot2 layers geom_line(), geom_point(), and geom_text(). Seaborn uses lineplot() with markers and adds individual labels with Matplotlib annotate().',
    presentation: 'Both use a blue line, annual ticks, and comma-formatted counts above each point. Direct labels make exact totals easy to compare. R controls label placement through its text layer, and Python controls offsets in points with Matplotlib.',
  },
  {
    id: '03_heatmap',
    name: 'Heatmap',
    detail: 'Region, year, and average monthly crime rate (per 100,000 population)',
    question: 'How do average monthly crime rates vary across Philippine regions and years?',
    interpretation: `The cells show the reported rate for each region and year. Rates vary across both dimensions, with the highest cell at ${describeRate(byRate.at(-1))} and the lowest at ${describeRate(byRate[0])} per 100,000 population.`,
    limit: 'Cell labels round the source rates to one decimal place. Each rate summarizes an entire region.',
    implementation: 'ggplot2 layers geom_tile() and geom_text() directly on the long data. Python pivots the data to a region-by-year matrix and uses heatmap() with built-in annotations.',
    presentation: 'R uses a custom light-to-red gradient and Python uses YlOrRd. The charts place regions in opposite vertical order. Both use printed cell values to support precise reading where colors are similar, although the 17 rows are best read at full size.',
  },
  {
    id: '04_cluster_map',
    name: 'Cluster map',
    detail: 'Region and ten standardized features (five annual crime rates and five annual solution-efficiency percentages)',
    question: 'What similarities and groupings can be identified among regions based on selected crime indicators?',
    interpretation: 'The row dendrogram shows which regional profiles merge as Ward hierarchical clustering proceeds. Bicol and Northern Mindanao form an early pair, as do CAR and Ilocos. Each column is standardized across regions using its sample standard deviation. Positive and negative z-scores indicate values above and below that column’s mean.',
    limit: 'The branches describe similarity across the selected indicators and years. No fixed cluster count is imposed, and the clusters do not locate geographical crime hotspots or measure physical proximity.',
    implementation: 'R passes the prepared z-score matrix to pheatmap with Euclidean distance and Ward.D2 linkage. Python computes the same column-wise z-scores and uses clustermap() with Euclidean distance and Ward linkage. Both cluster rows and retain the original feature order.',
    presentation: 'Both use a row dendrogram and diverging colors. R uses a custom blue–white–red palette, while Python centers vlag at zero and labels the color bar. The color scale helps read departures from the mean, and the dendrogram communicates similarity. Rotated feature labels benefit from a full-size view.',
  },
];

export const findings = [
  `${nationalFinding} The annual series fluctuated across the study period.`,
  `The National Capital Region (NCR) recorded a comparatively high rate, including ${describeRate(byRate.at(-1))}. BARMM recorded comparatively low rates, including ${describeRate(byRate[0])}. Rates are per 100,000 population.`,
  `The pooled regional scatterplot shows a positive association (Pearson r = ${correlation}).`,
  'Hierarchical clustering identifies regions with similar standardized crime-rate and solution-efficiency profiles.',
];

export const comparisonAnswer = 'ggplot2 builds the first three charts through composable layers and scales. Seaborn provides plot-specific functions, with Matplotlib handling layout and annotations. Both make the main patterns readable through consistent axes or labeled cells. Legend palettes, row ordering, and annotation controls account for specific presentation differences. The clustered heatmap uses pheatmap in R and Seaborn in Python.';

export const workflow = [
  'Acquire Philippine Statistics Authority (PSA) OpenSTAT Table 17.4, based on the Philippine National Police Crime Information Reporting and Analysis System (PNP-CIRAS). The supplied extract came through the independent Philippine Data Explorer mirror.',
  'Prepare the long indicator records and reshape them into one observation per geographic entry and year, with one column per indicator. Flag the national aggregate for separate analysis.',
  'Explore national totals by year, regional rate distributions, and pooled associations between rate and solution efficiency.',
  'Develop the scatterplot, line plot, and heatmap in R with ggplot2 and the clustered heatmap with pheatmap.',
  'Develop all four Python figures in Seaborn, with Matplotlib for labels, axes, and layout.',
  'Standardize each of ten annual rate and efficiency columns to sample z-scores across regions. Cluster the 17 regional rows with Euclidean distance and Ward linkage.',
  'Compare the paired figures and source implementations, including annotation, encoding, and readability.',
  'Summarize observed patterns and interpret them within the study’s descriptive scope.',
];

export const conclusion = `${nationalFinding} The figures show substantial regional differences in average monthly rates, a positive pooled association with solution efficiency, and groups of regions with similar standardized profiles. Static figures make the national timeline, regional contrasts, and multivariate patterns easier to inspect and document.`;

export const limitations = [
  'The dataset covers officially reported incidents. Reporting practices and administrative definitions can affect comparisons across places and years.',
  'The analysis is descriptive. Repeated observations within regions and the pooled correlation do not establish causal effects.',
  'Regional aggregates conceal local variation. Hierarchical clustering summarizes statistical similarity regardless of physical proximity.',
];
