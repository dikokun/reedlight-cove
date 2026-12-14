// Spots, times of day, tackle shop, quests and achievements.
export const SPOTS = [
 {name:'Reedlight Lake', sub:'calm reeds · carp & bass', sky:['#ffd9a0','#ff9e7d','#7ec8e3'], water:'#2e8fb8', deep:'#17617f', hill:'#4e937a', unlock:0},
 {name:'Copper River', sub:'fast current · trout & pike', sky:['#bfefff','#8fd0e8','#5aa9c9'], water:'#2a9d8f', deep:'#1d6f65', hill:'#386641', unlock:0},
 {name:'Moon Pier', sub:'deep sea · tuna & mythic', sky:['#2b2d5c','#6d597a','#e88ca0'], water:'#1d4e89', deep:'#102a4c', hill:'#243b55', unlock:3},
];
export const TIMES = [
 {name:'DAWN', icon:'☀', bite:1.5, note:'feeding frenzy'},
 {name:'DAY', icon:'☀', bite:1.0, note:'clear water'},
 {name:'DUSK', icon:'◐', bite:1.3, note:'rare window'},
 {name:'NIGHT', icon:'☾', bite:0.85, note:'mythic stirs'},
];
export const BAITS = [
 {name:'Worm', icon:'🪱', price:2, note:'all-round'},
 {name:'Corn Dough', icon:'🌽', price:4, note:'carp & koi'},
 {name:'Firefly Lure', icon:'✦', price:9, note:'bass & trout'},
 {name:'Silver Shad', icon:'🐟', price:16, note:'predators'},
];
export const GEAR = [
 {id:'rod', name:'Rod', tiers:['Bamboo Rod','Reed Rod','Carbon Rod','Moon Rod'], prices:[0,180,650,1800], note:'cast farther, drag stronger'},
 {id:'reel', name:'Reel', tiers:['Wood Reel','Brass Reel','Swift Reel','Tide Reel'], prices:[0,150,550,1500], note:'wider reel zone'},
 {id:'line', name:'Line', tiers:['Twine','Nylon','Braided','Star Thread'], prices:[0,120,480,1300], note:'tension tolerance'},
 {id:'box', name:'Icebox', tiers:['Basket','Icebox','Cold Chest','Pearl Chest'], prices:[0,200,700,1900], note:'keepnet + sell bonus'},
 {id:'sonar', name:'Sonar', tiers:['Eyes','Ripple Sonar','Depth Sonar','Reed Radar'], prices:[0,250,800,2200], note:'see fish before cast'},
];
export const QUESTS = [
 {id:'q1', text:'Catch 5 fish today', target:5, key:'catches', reward:60},
 {id:'q2', text:'Land a RARE or better', target:1, key:'rare', reward:120},
 {id:'q3', text:'Earn 300 coins selling', target:300, key:'earned', reward:90},
 {id:'q4', text:'Catch at 2 different spots', target:2, key:'spots', reward:80},
 {id:'q5', text:'Catch 10 fish today', target:10, key:'catches', reward:110},
 {id:'q6', text:'Land 2 RARE or better', target:2, key:'rare', reward:180},
 {id:'q7', text:'Earn 600 coins selling', target:600, key:'earned', reward:150},
 {id:'q8', text:'Catch at all 3 spots', target:3, key:'spots', reward:140},
 {id:'q9', text:'Land an EPIC or better', target:1, key:'epic', reward:250},
 {id:'q10', text:'Earn 1000 coins selling', target:1000, key:'earned', reward:220},
];
export const ACHIEVEMENTS = [
 {id:'a1', text:'First Catch', key:'catches', target:1},
 {id:'a2', text:'Ten in the Net', key:'catches', target:10},
 {id:'a3', text:'Rare Hunter', key:'rare', target:3},
 {id:'a4', text:'Mythic Witness', key:'mythic', target:1},
 {id:'a5', text:'Rich Angler 2000c', key:'earned', target:2000},
 {id:'a6', text:'Journal 10 species', key:'species', target:10},
 {id:'a7', text:'25 Catches', key:'catches', target:25},
 {id:'a8', text:'50 Catches', key:'catches', target:50},
 {id:'a9', text:'Epic Hunter', key:'epic', target:1},
 {id:'a10', text:'Legendary Hunter', key:'legendary', target:1},
 {id:'a11', text:'All 3 Spots', key:'spots', target:3},
 {id:'a12', text:'Journal Complete 18', key:'species', target:18},
 {id:'a13', text:'Rich Angler 5000c', key:'earned', target:5000},
 {id:'a14', text:'Rare Hunter x10', key:'rare', target:10},
];
export const RECIPES = [
 {name:'Perch Skewer', need:'any 2 fish', buff:'+energy', price:45},
 {name:'Golden Sashimi', need:'rare+ fish', buff:'+luck next 5 casts', price:160},
 {name:'Reed Soup', need:'3 fish', buff:'wider reel zone', price:90},
];
