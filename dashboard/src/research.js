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
const highEfficiency = regional.filter(row => efficiency(row) >= 75).length;
const annualTotals = national.map(row => `${formatCount(row.total_crime_incidents)} in ${row.year}`);
const highestRate = byRate.at(-1);
const lowestRate = byRate[0];
const nationalDecrease = Math.abs(nationalChange).toFixed(2);

export const chartTypes = [
  {
    id: '01_scatterplot',
    name: 'Scatterplot',
    detail: 'Average monthly crime rate and crime solution efficiency, with points colored by year.',
    question: 'How are average monthly crime rates and crime solution efficiency related across Philippine regions?',
    interpretation: 'Each dot shows one region in one year. The dots generally rise from left to right, so observations with higher crime rates tended to have higher solution efficiency. The dots are spread out, especially at lower crime rates.',
    limit: 'The chart combines five years of data for each region. Differences between regions and changes within the same region can both contribute to the pattern.',
    answer: `Across all ${regional.length} region-year observations, the Pearson correlation was ${correlation}. This positive relationship alone cannot tell us whether one indicator affects the other.`,
    implementation: 'In R, we used geom_point() and treated each year as a category for coloring the points. In Python, we used Seaborn’s scatterplot() with year as the hue and Matplotlib to set the labels and position the legend.',
    presentation: 'The R chart uses distinct colors for each year and a light grid. The Python chart uses the viridis palette and white outlines, which help separate some overlapping points.',
  },
  {
    id: '02_line_plot',
    name: 'Line plot',
    detail: 'Total reported crime incidents in the Philippines from 2020 to 2024.',
    question: 'How did reported crime incidents in the Philippines change from 2020 to 2024?',
    interpretation: `The national total fell from ${annualTotals[0]} to ${annualTotals[1]}. It rose to ${annualTotals[2]} and ${annualTotals[3]}, then dropped to ${annualTotals[4]}.`,
    limit: 'The chart shows five annual totals. The vertical scale is limited to around 350,000–415,000 to make year-to-year changes easier to see.',
    answer: `Reported incidents fell by ${nationalDecrease}% overall. The 2021 total was the lowest of the five years, and the increase through 2023 stayed below the 2020 total.`,
    implementation: 'In R, we built the line, dots, and labels in separate ggplot2 layers using geom_line(), geom_point(), and geom_text(). In Python, Seaborn’s lineplot() drew the line and markers, and Matplotlib’s annotate() added the counts.',
    presentation: 'Both charts use a blue line and print the exact count above each point. In R, we placed the labels through the text layer. In Python, we set how far above each marker the label would appear.',
  },
  {
    id: '03_heatmap',
    name: 'Heatmap',
    detail: 'Average monthly crime rate by region and year, per 100,000 people.',
    question: 'How did average monthly crime rates vary by region and year?',
    interpretation: `Darker cells show higher rates. The highest rate was ${rate(highestRate).toFixed(2)} in ${highestRate.region} in ${highestRate.year}, and the lowest was ${rate(lowestRate).toFixed(2)} in ${lowestRate.region} in ${lowestRate.year}. Both rates are per 100,000 people.`,
    limit: 'The chart labels round each rate to one decimal place. Each cell summarizes a whole region, so it cannot show differences within that region.',
    answer: 'NCR had comparatively high rates throughout the five years, while BARMM stayed near the lower end. Rates also changed within regions. For example, Davao Region’s rate peaked in 2021 and fell in each of the next three years.',
    implementation: 'In R, ggplot2 draws the colored tiles with geom_tile() and adds the numbers with geom_text(). In Python, we first arranged the data into a table with regions as rows and years as columns, then used Seaborn’s heatmap() to draw and label the cells.',
    presentation: 'The R chart uses a custom light-to-red scale, and the Python chart uses the YlOrRd palette. The regions run in opposite order, but both charts print the values so similar shades are easier to compare.',
  },
  {
    id: '04_cluster_map',
    name: 'Cluster map',
    detail: 'Regional profiles based on five annual crime rates and five annual solution-efficiency percentages.',
    question: 'Which regions had similar crime rates and crime solution efficiency over the five years?',
    interpretation: 'The branches on the left show which regions have similar profiles across the ten indicators. The colors show how each region compares with the mean for that column. Positive scores are above the mean, and negative scores are below it.',
    limit: 'The groupings depend on the indicators and years we chose. The branches show similarities in the data and cannot identify local crime hotspots or tell us how far apart the regions are.',
    answer: 'Bicol and Northern Mindanao join on an early branch, and CAR and Ilocos form another early pair. These pairs have similar profiles across the selected indicators. We left the full tree visible without choosing a fixed number of groups.',
    implementation: 'Python standardizes each column across regions using the sample standard deviation. R’s pheatmap uses the resulting scores with Ward.D2 linkage, while Seaborn’s clustermap() uses Ward linkage. Both use Euclidean distance to compare regions and keep the columns in their original order.',
    presentation: 'Both charts use blue and red to show values below and above the column average. R uses a custom blue–white–red palette, and Python uses vlag centered at zero with a labeled color scale. The angled year labels are easier to read at full size.',
  },
];

export const findings = [
  'The national total ended below its 2020 level after falling in 2021, rising for two years, and dropping again in 2024.',
  'The heatmap shows differences both between regions and from one year to the next.',
  `${highEfficiency} of the ${regional.length} region-year observations had crime solution efficiency of at least 75%.`,
  'The cluster map shows that some regions had similar profiles when we looked at crime rates and solution efficiency together.',
];

export const comparisonAnswer = 'Both sets of charts tell the same overall story because they use the same data. We built the scatterplot, line plot, and heatmap in R by adding layers in ggplot2. In Python, we used a separate Seaborn function for each chart and used Matplotlib for details such as labels and layout. For the cluster map, we used pheatmap in R and clustermap() in Python. Colors, label placement, and the heatmap row order are the most visible differences.';

export const workflow = [
  'We used Philippine Statistics Authority (PSA) OpenSTAT Table 17.4, which draws on the Philippine National Police Crime Information Reporting and Analysis System (PNP-CIRAS). We accessed the table through the Philippine Data Explorer mirror.',
  'We reorganized the records so each row represented one region or the Philippines as a whole in one year, with a separate column for each indicator.',
  'We used the national rows for the yearly incident totals and the regional rows to compare crime rates and solution efficiency.',
  'In R, we used ggplot2 for the scatterplot, line plot, and heatmap, and pheatmap for the cluster map.',
  'In Python, we made all four charts with Seaborn and used Matplotlib to adjust labels, axes, and layout.',
  'For the cluster map, we converted each of the ten columns to z-scores so the rates and percentages could be compared on the same scale. We then grouped the 17 regions using Euclidean distance and Ward’s method.',
  'We compared each R and Python chart pair to see how the colors, labels, and layout affected readability.',
  'We summarized the patterns we saw and considered what the available data could tell us.',
];

export const conclusion = 'Reported crime incidents in the Philippines ended lower in 2024 than in 2020, with increases in between. Crime rates varied by region and year, and higher rates tended to appear alongside higher solution efficiency. The cluster map showed that some regions had similar patterns across both indicators. Making the same charts in R and Python helped us see how choices such as labels and layout affect readability.';

export const limitations = [
  'The figures cover officially reported incidents. Differences in how incidents are reported or recorded can affect comparisons across places and years.',
  'Our study describes patterns in five years of data. The combined scatterplot includes repeated measurements of the same regions. It shows how the two indicators move together across those observations, while the study design leaves cause and effect unanswered.',
  'Regional figures can hide differences between cities and municipalities. Similar profiles in the cluster map do not imply similar safety conditions in every community.',
];
