/** The music of each moment: day 1 to 28, a = morning, p = evening. The first tune sets the mood, the second follows. */
export const MUSIC = {
  // week 1
  '1a': ['matin', 'poussins'], '1p': ['aria', 'cygne'], '2a': ['poussins', 'baba'], '2p': ['nocturne', 'hiver2'], '3a': ['printemps1', 'kiev'], '3p': ['gymnopedie', 'aria'], '4a': ['carnaval', 'printemps3'], '4p': ['hebrides', 'nocturne'],
  '5a': ['automne1', 'printemps3'], '5p': ['aquarium', 'nuit'], '6a': ['brandebourg', 'carnaval'], '6p': ['nuit', 'arabesque'], '7a': ['jupiter', 'italienne'], '7p': ['cygne', 'kiev'],
  // week 2
  '8a': ['printemps1', 'carnaval'], '8p': ['aquarium', 'gymnopedie'], '9a': ['brandebourg', 'italienne'], '9p': ['hiver2', 'arabesque'], '10a': ['printemps3', 'matin'], '10p': ['nocturne', 'aquarium'], '11a': ['hebrides', 'printemps1'], '11p': ['arabesque', 'cygne'],
  '12a': ['hiver1', 'automne1'], '12p': ['gymnopedie', 'aria'], '13a': ['carnaval', 'brandebourg'], '13p': ['aquarium', 'nuit'], '14a': ['kiev', 'printemps3'], '14p': ['cygne', 'nocturne'],
  // week 3
  '15a': ['italienne', 'jupiter'], '15p': ['hiver2', 'aria'], '16a': ['hiver1', 'matin'], '16p': ['nocturne', 'arabesque'], '17a': ['orage', 'italienne'], '17p': ['gymnopedie', 'nuit'], '18a': ['montagne', 'poussins'], '18p': ['aquarium', 'cygne'],
  '19a': ['baba', 'italienne'], '19p': ['gymnopedie', 'arabesque'], '20a': ['matin', 'carnaval'], '20p': ['aria', 'nocturne'], '21a': ['jupiter', 'kiev'], '21p': ['cygne', 'hiver2'],
  // week 4
  '22a': ['hebrides', 'jupiter'], '22p': ['gymnopedie', 'aquarium'], '23a': ['matin', 'printemps3'], '23p': ['cygne', 'aria'], '24a': ['italienne', 'brandebourg'], '24p': ['nocturne', 'hiver2'], '25a': ['automne1', 'poussins'], '25p': ['arabesque', 'nuit'],
  '26a': ['carnaval', 'printemps1'], '26p': ['gymnopedie', 'cygne'], '27a': ['poussins', 'fleurs'], '27p': ['aquarium', 'nocturne'], '28a': ['kiev', 'italienne'], '28p': ['fleurs', 'jupiter'],
};
/** After day 28, the endless island starts the list again. */
export const tunesFor = (day, am) => MUSIC[(day - 1) % 28 + 1 + (am ? 'a' : 'p')];
