export const META = {
  title: 'Averaging gradients doesn’t hide your text',
  dek: 'What can an ordinary participant in federated learning read from everyone else’s updates? Whole sentences, word for word.',
  date: 'Preprint, 18 November 2026',
  paper: 'https://arxiv.org/abs/2611.24689',
  code: 'https://github.com/DaSH-Lab-CSIS/client-stealing',
  authors: 'Omkar Shrikanth*, Soham Dambalkar*, Parag Jyoti Pal*, Advik Raj Basani, Arnab K. Paul',
  affiliations: 'BITS Pilani, Goa and MATS Research',
};

/* Each client keeps one colour everywhere on the page. */
export const CLIENTS = ['#5138D1', '#C62858', '#C66A00', '#008D96'];

/* New sentences verified in each round of the demonstration run.
   Taken from the vector data behind Figure 9 of the paper, where every point is a whole number of sentences. */
export const ROUNDS = [51, 26, 10, 5, 3, 3, 1, 1];
export const TOTAL = 128;
