import type { Entry } from '../types'

export const profile = {
  name: 'Ken Aoki',
  discipline: 'Mechanical Engineering',
  university: 'University of Hawaiʻi at Mānoa',
  interests: ['Robotics', 'Rocket propulsion', 'Computational fluid dynamics', 'Thermal engineering'],
  resume: '',
  email: 'kenaoki@hawaii.edu',
  linkedin: 'https://www.linkedin.com/in/ken-aoki',
  tools: ['Onshape', 'Fusion 360', 'ANSYS Fluent', 'COMSOL', 'MATLAB', 'Python', 'Ansys STK'],
}

export const experiences: Entry[] = [
  {
    id: 'ken',
    title: profile.name,
    section: 'About Me',
    organization: profile.university,
    position: 'Mechanical Engineering Student',
    overview:
      'I study mechanical engineering at the University of Hawaiʻi at Mānoa. In two research labs, I model flow and heat transfer in hybrid rockets and test how magnetic wheels hold robots against steel. I also led the five-person team that set a university record with our stair-climbing robot.',
  },
  {
    id: 'nasa',
    title: 'NASA Goddard Space Flight Center',
    section: 'Professional Experience',
    position: 'Incoming Thermal Engineering Intern',
    date: 'Spring 2027',
    status: 'Incoming',
    overview:
      'My upcoming internship focuses on thermal engineering for the Venus Mass Spectrometer on NASA’s DAVINCI mission. Planned work includes thermal testing and insulation evaluation.',
  },
  {
    id: 'hrpl',
    title: 'Hawaiʻi Rocket Propulsion Laboratory',
    section: 'Research',
    overview:
      'I use ANSYS Fluent to study how flow moves between stages of a CAMUI hybrid rocket. I also work on an experimental facility for studying the interaction between exhaust and water.',
  },
  {
    id: 'rip',
    title: 'RIP Lab',
    section: 'Research',
    category: 'Research and Robotics',
    organization: 'Renewable Energy, Industrial Automation, Precision Engineering Laboratory',
    overview:
      'I started by repairing the IIR inspection robot and testing its wheels. For the next robot, MIR, I designed and tested wheels with more adhesion per unit mass, then developed a switchable magnet for repair work.',
  },
  {
    id: 'design',
    title: 'Engineering Projects',
    section: 'Engineering Projects',
    category: 'Mechanical Design',
    overview:
      'I led mechanical design for a record-setting stair-climbing robot. My independent projects include a Python analysis tool and a conceptual thermal propulsion study.',
  },
  {
    id: 'space',
    title: 'Space Systems',
    section: 'Space Systems',
    category: 'Aerospace Engineering',
    overview:
      'I analyzed flight telemetry for Team Hokulele and modeled orbital decay for the Neutron 2 CubeSat. I’m also interested in lunar exploration.',
  },
  {
    id: 'education',
    title: 'Education and Achievements',
    section: 'Education',
    organization: profile.university,
    position: profile.discipline,
    related: ['stairs', 'camui', 'climber'],
    overview:
      'My ME 213 team took first place and set a university record in 73 seconds. Alongside my coursework, I conduct research in propulsion and wall-climbing robotics.',
  },
]
