export enum Community {
  MINAWAN = 'minawan',
  GOOMER = 'goomer',
  MINYAN = 'minyan',
  WORMPAL = 'wormpal',
  SHOOMINION = 'shoominion',
  CUTIEPIE = 'cutiepie'
}

export const communityChannels: { [key in Community]: string } = {
  minawan: 'cerbervt',
  goomer: 'gomi',
  minyan: 'minikomew',
  wormpal: 'chrchie',
  shoominion: 'shoomimi',
  cutiepie: 'chachayourvmom'
};
