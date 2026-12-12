import { apiKey } from './environment.generated';

export const environment = {
  production: true,
  companyName: 'DskLabs',
  companyName2: 'DskGifs App',
  companySlogan: 'Encuentra los mejores GIFs',

  // ApiKeys
  // https://developers.giphy.com/docs/api/endpoint/#search
  apiKey,
  giphyUrl: 'https://api.giphy.com/v1'
};
