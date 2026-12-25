// Edit the two lists below. See README.md for file formats and example entries.
const reports = [
  {title:"Signal peaks across sensors", label:"Illustrative report · Synthetic scenario and data",
   description:"Where does the signal peak, and how do the sensors compare? A snapshot of the interactive landscape at frame 0.", sample:true}
];
const gallery = [
  {title:"Layered signals",label:"Illustrative · 3D study",study:"ridge",alt:"Turquoise ridges rising in a series of offset peaks."},
  {title:"Sound & rhythm",label:"Illustrative · Waveform",study:"wave",alt:"A mirrored coral waveform that varies in height across a dark field."},
  {title:"One sensor at a time",label:"Illustrative · Small multiples",study:"profiles",alt:"Six profiles from simulated sensors shown at the same scale."}
];

// Visual Articles. Each weighted example uses two fictional groups, A and B.
// Use whole percentages. Counts are in multiples of 100 so results are exact.
const visualArticles = [
  {kind:'weighted',title:'When two averages tell different stories',
   intro:'Imagine two batches of paper shapes. One group has a higher share of folded shapes. If you combine both batches, what fraction of all shapes are folded?',
   names:['Stars','Fans'],rates:[90,50],initial:300,fixed:100}
];
