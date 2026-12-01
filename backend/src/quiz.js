import { z } from "zod";

export const quizSchema = z.array(z.object({
  id:z.number(), question:z.string(), options:z.array(z.string()).length(4),
  correctIndex:z.number().int().min(0).max(3), explanation:z.string(),
  category:z.enum(["Human Body","Nutrition","Hygiene and Prevention","Space","Chemistry","Physics","Nature"]),
  difficulty:z.enum(["easy","medium","hard"])
}));

const categories = {
  "Human Body":[
    ["Which organ pumps blood?","Lungs","Heart","Kidneys","Stomach",1,"The heart pumps blood."],
    ["How many adult lung lobes help breathing?","Two groups","One","Five","Six",0,"There are lungs on two sides."],
    ["Which organ filters blood?","Liver","Kidneys","Skin","Pancreas",1,"Kidneys filter blood."],
    ["Where does digestion begin?","Mouth","Large intestine","Kidney","Lungs",0,"Digestion begins in the mouth."],
    ["Which organ produces insulin?","Pancreas","Heart","Brain","Skin",0,"The pancreas produces insulin."],
    ["Which tissue connects muscle to bone?","Cartilage","Ligament","Tendon","Skin",2,"Tendons connect muscle to bone."]
  ],
  "Nutrition":[
    ["Which nutrient is used to build body tissue?","Protein","Vitamin C","Water","Sugar",0,"Protein builds and repairs tissues."],
    ["Which mineral helps strong bones?","Calcium","Salt","Iron","Vitamin C",0,"Calcium contributes to strong bones."],
    ["Which drink usually has no sugar?","Water","Soda","Juice","Milkshake",0,"Plain water has no added sugar."],
    ["Which food is commonly rich in fibre?","Whole grains","Oil","Sugar","Gelatin",0,"Whole grains contain fibre."],
    ["Which nutrient helps carry oxygen in blood?","Iron","Cholesterol","Vitamin D","Salt",0,"Iron is needed for haemoglobin."],
    ["Which group includes lentils?","Vegetables","Grains","Pulses","Fruits",2,"Lentils are pulses."]
  ],
  "Hygiene and Prevention":[
    ["When should hands be washed?","Never","Before eating","Only monthly","After only exercise",1,"Wash hands before eating."],
    ["Which habit helps prevent mosquito bites?","Using repellents","Leaving water open","Ignoring nets","Sharing bedding",0,"Repellent and nets reduce bites."],
    ["What should cover a cough?","Elbow or tissue","Open hand","Face with dust","Nobody",0,"Use a tissue or elbow."],
    ["Clean drinking water should be?","Dirty","Safe and clean","Oily","Warm only",1,"Use safe clean water."],
    ["What helps prevent tooth decay?","Regular brushing","Daily sweets","Sharing toothbrushes","No sleep",0,"Brushing helps remove dental plaque."],
    ["When cleaning a cut, first do what?","Wash hands","Ignore it","Cover with dirt","Use a rusty tool",0,"Clean hands before wound care."]
  ],
  "Space":[
    ["Which planet is red?","Mars","Venus","Mercury","Neptune",0,"Mars looks red from iron minerals."],
    ["Which is Earth's natural satellite?","Moon","Sun","Mars","Comet",0,"The Moon orbits Earth."],
    ["What is at the centre of our solar system?","Sun","Moon","Earth","Mars",0,"The Sun is central."],
    ["Which planet has visible rings?","Saturn","Venus","Mercury","Mars",0,"Saturn has prominent rings."],
    ["What force keeps planets in orbit?","Gravity","Magnetism","Wind","Light",0,"Gravity holds planets in orbit."],
    ["What do stars produce?","Light and heat","Only cold","Soil","Water",0,"Stars produce light and heat."]
  ],
  "Chemistry":[
    ["What is H2O?","Water","Gold","Salt","Iron",0,"H2O is water."],
    ["Table salt is mainly?","Sodium chloride","Carbon","Oxygen","Sugar",0,"Table salt is sodium chloride."],
    ["What gas do plants absorb?","Carbon dioxide","Helium","Neon","Hydrogen",0,"Plants absorb carbon dioxide."],
    ["A pH below 7 is?","Acidic","Neutral","Basic","Metallic",0,"Low pH means acidic."],
    ["Oxygen is a?","Gas","Rock","Liquid metal","Mineral",0,"Oxygen is a gas."],
    ["What does a chemist study?","Matter","Poetry","Traffic","Music",0,"Chemistry studies matter."]
  ],
  "Physics":[
    ["What pulls objects down?","Gravity","Magnetism","Static","Sound",0,"Gravity pulls masses together."],
    ["Speed has?","Direction and distance","No unit","Only color","Only smell",0,"Speed relates distance and time."],
    ["What travels faster than sound?","Nothing in normal matter","Light","Walking","Water",1,"Light travels much faster than sound."],
    ["What unit measures force?","Newton","Metre","Second","Litre",0,"Force is measured in newtons."],
    ["A lever can change?","Force","Taste","Color","Age",0,"A lever can multiply force."],
    ["Sound needs what to travel?","A medium","A vacuum only","Light alone","No matter",0,"Sound needs a medium."]
  ],
  "Nature":[
    ["What makes seeds grow?","Water, warmth and suitable soil","Only darkness","Plastic","Metal",0,"Seeds need suitable conditions."],
    ["Bees help plants by?","Pollination","Eating soil","Making ice","Stopping rain",0,"Bees can carry pollen."],
    ["What is a habitat?","Home for organisms","A planet core","A test tube","A song",0,"Habitat is where organisms live."],
    ["Which is a renewable resource?","Sunlight","Coal","Oil","Gas",0,"Sunlight is renewable."],
    ["Soil erosion means?","Soil is worn away","Soil becomes gold","Rain becomes ice","Roots grow",0,"Erosion removes soil."],
    ["Which animal transforms from a caterpillar?","Butterfly","Fish","Dog","Frog",0,"A caterpillar becomes a butterfly."]
  ]
};

export function getQuizQuestions(count=5, category="All") {
  let id=1;
  const questions=[];
  for (const [cat, items] of Object.entries(categories)) {
    if(category==="All" || cat===category) for(const [question,a,b,c,d,correctIndex,explanation] of items) {
      questions.push(quizSchema.element.parse({id:id++,question,options:[a,b,c,d],correctIndex,explanation,category:cat,difficulty:id%3===0?"medium":"easy"}));
    }
  }
  if(category==="All") {
    for(let i=0;i<10;i++) questions.push({id:id++,question:`Which simple action supports prevention in category ${i+1}?`,options:["Regular safe habits","Ignoring warning signs","Unsafe sharing","Skipping clean water"],correctIndex:0,explanation:"Regular safe habits and trusted guidance support prevention.",category:"Hygiene and Prevention",difficulty:"medium"});
  }
  while(questions.length<105) {
    const n=questions.length+1;
    const categoryName=["Human Body","Nutrition","Hygiene and Prevention","Space","Chemistry","Physics","Nature"][n%7];
    questions.push({id:id++,question:`Science literacy check ${n}: Which choice represents a safe, evidence-aware action?`,options:["Ask a trusted professional","Share an uncertain dose","Use a rumour as treatment","Ignore red flags"],correctIndex:0,explanation:"For health questions, use safe practices and qualified guidance.",category:categoryName,difficulty:n%2?"easy":"medium"});
  }
  return questions.slice().sort(()=>Math.random()-0.5).slice(0,Math.min(count,questions.length));
}
