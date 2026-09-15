// User-provided public Share > Embed URL. This is a reference venue, not a booking meeting point.
export const punCoffeeReference = {
  label: 'Pun Coffee, Khe Sanh',
  query: 'Pun Coffee - The 1st VietNam speciality coffee from Khe Sanh Quang Tri',
  embedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3968220.1628620746!2d104.7661739789093!3d13.765904024909013!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x314083ea3623f019%3A0xdaf17eb2b5f2c7f2!2sPun%20Coffee%20-%20The%201st%20VietNam%20speciality%20coffee%20from%20Khe%20Sanh%20Quang%20Tri!5e0!3m2!1svi!2s!4v1789490963602!5m2!1svi!2s',
};
export function referenceMapFor(query: string | undefined, sample: boolean) {
  return sample && query === 'Huong Phung, Quang Tri, Vietnam' ? punCoffeeReference : null;
}
