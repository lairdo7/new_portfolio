"use strict";

// All the portfolio content lives here so index.js stays about rendering.
// Keep this in sync with the website when either one changes.

const SITE = "https://lairdscabar.com";

module.exports = {
  site: SITE,

  name: "Laird Scabar",
  tagline: "mechanical & mechatronics engineering @ UBC",

  about: [
    "I'm a mechanical engineering student at UBC specializing in mechatronics. I like building cool stuff with cool people.",
    "",
    "Most of what I make sits where mechanical design meets electronics: CAD it, machine or print it, then write the firmware that makes it move. I'd rather hand-roll the sensor logic and learn how it works than drop in a library.",
    "",
    "Currently into robotics, physical AI, and anything that challenges me.",
  ],

  education: {
    degree: "B.A.Sc. Mechanical Engineering",
    detail: "Mechatronics specialization",
    school: "University of British Columbia",
    grad: "Expected graduation 2029",
  },

  seeking: "Seeking a 4, 8 or 12 month internship or co-op starting May 2027",

  certs: [
    ["CSWP", "Certified SolidWorks Professional"],
    ["CSWA", "Certified SolidWorks Associate"],
  ],

  experience: [
    {
      when: "Sept 2026 - Present",
      role: "Drivetrain Engineer",
      org: "UBC Formula Electric",
      tag: "Design team",
      url: "https://www.ubcformulaelectric.com/",
      blurb:
        "On the drivetrain sub-team for UBC's Formula SAE electric race car, which the team designs, builds and races each year.",
    },
    {
      when: "May 2026 - Aug 2026",
      role: "Mechanical Engineering Intern",
      org: "VETS Group",
      tag: "Internship",
      url: "https://vetsgroup.com/",
      blurb:
        "Four-month internship supporting mechanical engineering work on industrial ventilation, HVAC, and dust collection projects.",
    },
    {
      when: "Sept 2025 - May 2026",
      role: "Drivetrain Engineer",
      org: "SUBC, UBC Submarine Design Team",
      tag: "Design team",
      url: "https://subc.ca",
      blurb:
        "Designed and validated 2:1 straight-bevel gearbox components for our human-powered submarine. Cut side plate mass 37% and eliminated slippage on the driving pinion.",
    },
    {
      when: "2015 - 2025",
      role: "Film & Television Actor",
      org: "Netflix, Disney, CBC, Amazon Prime",
      tag: "On pause",
      url: "https://www.imdb.com/name/nm9478122/",
      blurb:
        "A decade of live-action and animated productions, starting at age eight. On pause while I'm at UBC.",
    },
    {
      when: "2020 - Present",
      role: "Terry Fox Run Organizer",
      org: "Community volunteer lead, Surrey BC",
      tag: "Volunteer",
      url: "https://terryfox.org",
      blurb:
        "Coordinating volunteers, sponsors, and route planning for my community's annual run, contributing to over $50,000 raised for cancer research.",
    },
  ],

  projects: [
    {
      title: "Oculus-Controlled Robotic Arm",
      kind: "Robotics",
      path: "/project-arm.html",
      blurb:
        "A 5-DOF arm I designed, printed and wired myself, driven in real time from a VR headset.",
      detail: [
        "Modelled in SolidWorks, every part printed from scratch, no kit. Joint loads carried on bearings rather than servo output shafts.",
        "A WebXR app solves closed-form inverse kinematics at 50 Hz and ESP32 firmware enforces per-joint velocity and acceleration limits.",
        "Next: a PCB to clean up the breadboard and jumper wires.",
      ],
      tools: ["SolidWorks", "3D printing", "ESP32", "WebXR", "C++"],
    },
    {
      title: "Magnetic Levitation Device",
      kind: "Mechatronics",
      path: "/project-maglev.html",
      blurb:
        "Machined, fabricated and hand-built an analog levitation rig. Highest grade in a class of 127.",
      detail: [
        "Lathe, mill and drill press for the aluminum coil mount and the stand that doubles as a heatsink for the BJT.",
        "Waterjet, press brake and spot welder for the sheet metal enclosure.",
        "Hand-soldered the whole board from the schematic up: Hall sensor into an op-amp error stage, derivative compensation, current-sense inner loop, then the BJT driving the coil.",
        "Held levitation overnight, about 12 hours unattended.",
      ],
      tools: ["Machining", "Sheet metal", "Analog circuits", "Soldering"],
    },
    {
      title: "Make-Up Air Unit Relocation",
      kind: "HVAC & industrial",
      path: "/project-mua.html",
      blurb:
        "Rerouted the duct for four relocated make-up air units, and designed the towers holding it up.",
      detail: [
        "Internship work at VETS Group on a live industrial site. Duct routing to SMACNA and ASHRAE, plus the support towers.",
      ],
      tools: ["AutoCAD", "SMACNA", "ASHRAE"],
    },
    {
      title: "SUBC Gearbox Enclosure",
      kind: "Mechanical design",
      path: "/project-submarine.html",
      blurb:
        "The gearbox enclosure for UBC's competition submarine. Designed it, helped manufacture it.",
      detail: [
        "Designed the whole enclosure and helped manufacture it.",
        "FEA and hand calcs backed a 37% mass cut on the side plates without losing stiffness where the bearings load it.",
      ],
      tools: ["SolidWorks", "FEA", "CNC", "GD&T"],
    },
    {
      title: "Gearbox Step-Down Collar",
      kind: "Mechanical design",
      path: "/project-collar.html",
      blurb:
        "Designed and machined the collar that stopped the driving pinion slipping on its shaft.",
      detail: [
        "The shaft steps from 0.500 in down to 0.375 in, and that joint is where the pinion kept slipping and drifting out of alignment.",
        "Designed it, made the drawings, and machined it myself.",
      ],
      tools: ["SolidWorks", "Machining", "GD&T", "Drawings"],
    },
    {
      title: "Self-Balancing Robot",
      kind: "Robotics",
      path: "/project-balancebot.html",
      blurb:
        "A two-wheel robot that reads its own tilt and drives the wheels to stay upright.",
      detail: [
        "Wrote the firmware by hand and deliberately avoided the usual libraries: woke the MPU6050 out of sleep, set its ranges, and read the measurement registers myself over I2C, shifting the high byte up eight bits and ORing the low one in to rebuild each reading.",
        "First version was sheet metal, cardboard and tape in my dorm room.",
      ],
      tools: ["Arduino", "C++", "I2C", "3D printing", "Controls"],
    },
    {
      title: "Autonomous Robotic Claw",
      kind: "Robotics",
      path: "/project-claw.html",
      blurb:
        "An Arduino claw that senses an object's distance and grips it without input.",
      detail: [
        "Ultrasonic ranging into a grip routine, no operator in the loop. Sheet metal frame, Arduino and C++.",
      ],
      tools: ["Arduino", "C++", "Sheet metal"],
    },
    {
      title: "Wedoo (nwHacks '26)",
      kind: "Mobile",
      path: "/project-wedoo.html",
      blurb:
        "A group accountability app built in 24 hours on 2 Red Bulls and under an hour of sleep.",
      detail: [
        "React Native front end on Supabase, designed in Figma. Built end to end inside the nwHacks 2026 window.",
      ],
      tools: ["React Native", "Supabase", "Figma"],
    },
    {
      title: "Python Internship Scraper",
      kind: "Automation",
      path: "/project-scraper.html",
      blurb:
        "Aggregates postings from the Greenhouse and Lever APIs into one filterable dashboard.",
      detail: [
        "Pulls from the Greenhouse and Lever APIs, normalizes the postings, and serves them through a filterable Streamlit dashboard.",
      ],
      tools: ["Python", "Pandas", "Streamlit"],
    },
  ],

  skills: [
    ["CAD & design", ["SolidWorks", "Revit", "AutoCAD", "CADmep", "GD&T", "FEA"]],
    ["Code", ["Python", "C / C++", "MATLAB", "Arduino", "Git / GitHub"]],
    ["Making", ["CNC machining", "Lathe & mill", "Sheet metal", "3D printing", "Soldering"]],
  ],

  contact: [
    ["Website", SITE, SITE],
    ["Email", "lairdscabar@gmail.com", "mailto:lairdscabar@gmail.com"],
    ["GitHub", "github.com/lairdo7", "https://github.com/lairdo7"],
    ["LinkedIn", "linkedin.com/in/lairdscabar", "https://linkedin.com/in/lairdscabar"],
    ["Resume", SITE + "/assets/Laird-Scabar-Resume.pdf?v=61b5978e", SITE + "/assets/Laird-Scabar-Resume.pdf?v=61b5978e"],
  ],
};
