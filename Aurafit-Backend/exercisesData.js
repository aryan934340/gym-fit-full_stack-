// ============================================================
// utils/exercisesData.js — Single source of truth for exercises
// ============================================================

module.exports = {
  gym: {
    "Regular Fitness": {
      warmups: ["5 min treadmill jog","Arm circles x20","Hip rotations x15","Leg swings x10 each","Jumping jacks x30"],
      exercises: [
        { name:"Treadmill Run",          sets:1, reps:"20 min", calories:220, muscle:"Cardio",     equipment:"Treadmill" },
        { name:"Lat Pulldown",           sets:3, reps:"12",     calories:80,  muscle:"Back",       equipment:"Cable Machine" },
        { name:"Chest Press Machine",    sets:3, reps:"12",     calories:75,  muscle:"Chest",      equipment:"Machine" },
        { name:"Leg Press",              sets:3, reps:"15",     calories:90,  muscle:"Legs",       equipment:"Machine" },
        { name:"Shoulder Press Machine", sets:3, reps:"12",     calories:70,  muscle:"Shoulders",  equipment:"Machine" },
      ],
    },
    "Bodybuilding": {
      warmups: ["10 min cardio warmup","Rotator cuff band work x15","Cat-cow stretches x10","Shoulder dislocates x10","Light pump set with empty bar"],
      exercises: [
        { name:"Barbell Bench Press",    sets:4, reps:"8-10",  calories:120, muscle:"Chest",       equipment:"Barbell" },
        { name:"Incline Dumbbell Press", sets:3, reps:"10-12", calories:100, muscle:"Upper Chest", equipment:"Dumbbells" },
        { name:"Cable Flyes",            sets:3, reps:"12-15", calories:80,  muscle:"Chest",       equipment:"Cable" },
        { name:"Barbell Row",            sets:4, reps:"8-10",  calories:130, muscle:"Back",        equipment:"Barbell" },
        { name:"Seated Cable Row",       sets:3, reps:"12",    calories:90,  muscle:"Back",        equipment:"Cable" },
        { name:"Barbell Curl",           sets:3, reps:"10",    calories:70,  muscle:"Biceps",      equipment:"Barbell" },
        { name:"Skull Crushers",         sets:3, reps:"10",    calories:75,  muscle:"Triceps",     equipment:"EZ Bar" },
      ],
    },
    "Calisthenics": {
      warmups: ["Wrist circles x20","Scapular pull-ups x10","Plank hold 30s","Deep squat hold 30s","Hollow body hold 20s"],
      exercises: [
        { name:"Pull-ups",            sets:4, reps:"8-12", calories:100, muscle:"Back/Biceps",      equipment:"Pull-up Bar" },
        { name:"Dips",                sets:4, reps:"10-15",calories:90,  muscle:"Chest/Triceps",    equipment:"Dip Bars" },
        { name:"Muscle-up Negatives", sets:3, reps:"5",    calories:85,  muscle:"Full Upper Body",  equipment:"Pull-up Bar" },
        { name:"L-Sit Hold",          sets:3, reps:"20s",  calories:60,  muscle:"Core",             equipment:"Parallel Bars" },
        { name:"Handstand Practice",  sets:3, reps:"30s",  calories:70,  muscle:"Shoulders/Core",   equipment:"Wall" },
      ],
    },
    "Powerlifting": {
      warmups: ["Hip flexor stretch 60s","Goblet squats x10","Good mornings x10","Band pull-aparts x20","Box jumps x5"],
      exercises: [
        { name:"Barbell Back Squat",    sets:5, reps:"5",   calories:180, muscle:"Legs/Glutes",     equipment:"Barbell + Rack" },
        { name:"Conventional Deadlift", sets:4, reps:"3-5", calories:200, muscle:"Full Posterior",  equipment:"Barbell" },
        { name:"Bench Press",           sets:5, reps:"5",   calories:140, muscle:"Chest",           equipment:"Barbell" },
        { name:"Overhead Press",        sets:3, reps:"5",   calories:110, muscle:"Shoulders",       equipment:"Barbell" },
        { name:"Romanian Deadlift",     sets:3, reps:"8",   calories:150, muscle:"Hamstrings",      equipment:"Barbell" },
      ],
    },
  },

  home: {
    "Regular Fitness": {
      warmups: ["March in place 2 min","Arm swings x20","Torso twists x15","Ankle rolls x10 each","High knees 30s"],
      exercises: [
        { name:"Jumping Jacks",      sets:3, reps:"30",      calories:60, muscle:"Full Body",       equipment:"None" },
        { name:"Bodyweight Squats",  sets:3, reps:"20",      calories:70, muscle:"Legs",            equipment:"None" },
        { name:"Push-ups",           sets:3, reps:"15",      calories:65, muscle:"Chest/Triceps",   equipment:"None" },
        { name:"Mountain Climbers",  sets:3, reps:"20 each", calories:80, muscle:"Core/Cardio",     equipment:"None" },
        { name:"Glute Bridges",      sets:3, reps:"20",      calories:55, muscle:"Glutes",          equipment:"None" },
      ],
    },
    "Bodybuilding": {
      warmups: ["Dynamic arm swings x20","Hip circles x15","Leg swings x10 each","Inchworm x5","Walkout push-up x5"],
      exercises: [
        { name:"Diamond Push-ups",      sets:4, reps:"12",      calories:80, muscle:"Triceps/Chest", equipment:"None" },
        { name:"Wide Push-ups",         sets:4, reps:"12",      calories:80, muscle:"Chest",         equipment:"None" },
        { name:"Pike Push-ups",         sets:3, reps:"10",      calories:70, muscle:"Shoulders",     equipment:"None" },
        { name:"Dumbbell Rows",         sets:4, reps:"12",      calories:90, muscle:"Back",          equipment:"Dumbbells" },
        { name:"Dumbbell Bicep Curls",  sets:3, reps:"12",      calories:65, muscle:"Biceps",        equipment:"Dumbbells" },
        { name:"Reverse Lunges",        sets:3, reps:"12 each", calories:85, muscle:"Legs",          equipment:"None" },
      ],
    },
    "Calisthenics": {
      warmups: ["Shoulder rolls x20","Wrist prep circles x20","Cat-cow x10","Downward dog hold 30s","Bear crawl 10 steps"],
      exercises: [
        { name:"Pull-ups (Door Bar)",        sets:4, reps:"8",      calories:90, muscle:"Back",       equipment:"Door Bar" },
        { name:"Decline Push-ups",           sets:4, reps:"12",     calories:85, muscle:"Upper Chest",equipment:"Chair" },
        { name:"Pistol Squat Progression",   sets:3, reps:"6 each", calories:80, muscle:"Legs",       equipment:"None" },
        { name:"Tuck Planche Hold",          sets:4, reps:"15s",    calories:75, muscle:"Core/Chest", equipment:"Floor" },
        { name:"Hollow Body Rocks",          sets:3, reps:"15",     calories:65, muscle:"Core",       equipment:"None" },
      ],
    },
    "Powerlifting": {
      warmups: ["Hip flexor lunge stretch 60s","Bodyweight squat x15","Good morning stretch x10","Glute activation band x20","Box jump on chair x5"],
      exercises: [
        { name:"Dumbbell Goblet Squat",  sets:5, reps:"8",      calories:120, muscle:"Legs",             equipment:"Dumbbell" },
        { name:"Single Leg Deadlift",    sets:4, reps:"8 each", calories:110, muscle:"Posterior Chain",  equipment:"Dumbbell" },
        { name:"Floor Press",            sets:4, reps:"8",      calories:100, muscle:"Chest",            equipment:"Dumbbells" },
        { name:"Dumbbell Overhead Press",sets:3, reps:"8",      calories:90,  muscle:"Shoulders",        equipment:"Dumbbells" },
        { name:"Dumbbell Sumo Deadlift", sets:4, reps:"6",      calories:130, muscle:"Full Body",        equipment:"Dumbbell" },
      ],
    },
  },

  park: {
    "Regular Fitness": {
      warmups: ["Light jog 3 min","Leg swings on bench x10","Shoulder circles x20","Hip openers x10","Calf raises x20"],
      exercises: [
        { name:"Park Run / Sprint Intervals", sets:1, reps:"20 min", calories:240, muscle:"Cardio",       equipment:"None" },
        { name:"Bench Step-ups",              sets:3, reps:"15 each",calories:90,  muscle:"Legs/Glutes",  equipment:"Bench" },
        { name:"Incline Push-ups on Bench",   sets:3, reps:"15",     calories:70,  muscle:"Chest",        equipment:"Bench" },
        { name:"Bench Dips",                  sets:3, reps:"12",     calories:75,  muscle:"Triceps",      equipment:"Bench" },
        { name:"Jump Squats",                 sets:3, reps:"12",     calories:95,  muscle:"Legs",         equipment:"None" },
      ],
    },
    "Bodybuilding": {
      warmups: ["Jog to warm up muscles 3 min","Arm circles large+small x20","Hip mobility work x15","Glute activation squats x15","Band pull-aparts x20"],
      exercises: [
        { name:"Pull-ups on Bar",                  sets:4, reps:"8-10",   calories:100, muscle:"Back/Biceps",    equipment:"Pull-up Bar" },
        { name:"Incline/Decline Push-up Superset", sets:4, reps:"10 each",calories:110, muscle:"Chest",          equipment:"Bench" },
        { name:"Dips on Parallel Bars",            sets:4, reps:"12",     calories:95,  muscle:"Chest/Triceps",  equipment:"Parallel Bars" },
        { name:"Resistance Band Rows",             sets:3, reps:"15",     calories:80,  muscle:"Back",           equipment:"Resistance Band" },
        { name:"Bulgarian Split Squats",           sets:3, reps:"10 each",calories:100, muscle:"Legs",           equipment:"Bench" },
      ],
    },
    "Calisthenics": {
      warmups: ["Bar hang 30s","Scapular retractions x10","Skin the cat x3","Active shoulder circles","Squat to stand x10"],
      exercises: [
        { name:"Muscle-ups",             sets:4, reps:"5",       calories:120, muscle:"Full Upper Body",  equipment:"High Bar" },
        { name:"Front Lever Progression",sets:4, reps:"10s hold",calories:100, muscle:"Core/Back",        equipment:"Bar" },
        { name:"Human Flag Progression", sets:3, reps:"8s hold", calories:90,  muscle:"Core/Shoulders",   equipment:"Vertical Bar" },
        { name:"Bar Kips",               sets:3, reps:"10",      calories:85,  muscle:"Full Body",        equipment:"Bar" },
        { name:"Shrimp Squats",          sets:3, reps:"6 each",  calories:80,  muscle:"Legs",             equipment:"None" },
      ],
    },
    "Powerlifting": {
      warmups: ["Dynamic warm-up jog 5 min","Resistance band squat x15","Hip flexor stretch 60s","Explosive squat jumps x5","Shoulder opener stretch x10"],
      exercises: [
        { name:"Box Jumps (Bench)",            sets:4, reps:"5",       calories:110, muscle:"Explosive Legs",  equipment:"Bench" },
        { name:"Weighted Pull-ups (Backpack)", sets:4, reps:"5",       calories:120, muscle:"Back",            equipment:"Bar + Backpack" },
        { name:"Pistol Squats",                sets:4, reps:"5 each",  calories:100, muscle:"Legs",            equipment:"None" },
        { name:"Dips (Weighted if possible)",  sets:5, reps:"5",       calories:110, muscle:"Chest/Triceps",   equipment:"Bars" },
        { name:"Sprint Drills",                sets:5, reps:"40m sprint",calories:140,muscle:"Legs/Cardio",    equipment:"None" },
      ],
    },
  },
};
