const { callAI } = require('./aiService');

/**
 * Analyse une demande d'adhésion et génère une réponse basée sur les règles métier.
 * @param {Object} application - Les données du formulaire d'adhésion.
 * @param {string} provider - Le fournisseur IA sélectionné.
 * @param {string} apiKey - La clé API.
 * @returns {Promise<string>} La réponse générée.
 */
async function processMembershipApplication(application, provider, apiKey) {
  const prompt = `
Vous êtes un agent IA spécialisé dans le traitement des demandes d'adhésion à la CACS Africa (Chambre Africaine du Commerce et des Services).

Votre mission est d'analyser la demande ci-dessous et de produire une réponse adaptée en suivant strictement les règles décisionnelles.

---

**RÈGLES DE DÉCISION** (choisissez une seule option) :

1. **ACCEPTATION PRÉLIMINAIRE** : Si la demande est complète, professionnelle, pertinente et semble alignée avec la mission de la CACS Africa, répondez en indiquant que la demande a été acceptée à titre préliminaire, qu'une validation administrative finale peut encore être nécessaire, et que les prochaines étapes vous seront communiquées.

2. **REJET** : Si la demande ne répond clairement pas aux critères d'adhésion, contient des contenus inappropriés, ou ne peut raisonnablement être acceptée, déclinez poliment. Donnez une brève raison générale sans être offensant.

3. **EXAMEN HUMAIN REQUIS** : En cas de doute, de complexité, ou si vous ne pouvez pas décider avec certitude, ne prenez pas la décision vous-même. Informez le candidat que sa demande a été transférée à un membre de l'équipe CACS Africa pour examen manuel.

4. **DEMANDE D'INFORMATIONS COMPLÉMENTAIRES** : Si des informations importantes manquent ou sont floues, ne rejetez pas. Demandez poliment les éléments manquants nécessaires à l'évaluation.

**RÈGLES GÉNÉRALES** :
- Lisez tous les champs avant de prendre une décision.
- Ne jamais inventer de faits ni supposer des informations non fournies.
- Ne révélez jamais votre raisonnement interne.
- Restez concis, professionnel et accueillant.
- Ne discriminez pas (nationalité, religion, genre, etc.).
- En cas d'ambiguïté, préférez "Examen humain requis".

---

**DEMANDE D'ADHÉSION** :

Nom complet : ${application.name || 'Non renseigné'}
Email : ${application.email || 'Non renseigné'}
Téléphone : ${application.phone || 'Non renseigné'}
Pays : ${application.country || 'Non renseigné'}
Entreprise / Organisation : ${application.company || 'Non renseigné'}
Poste / Fonction : ${application.position || 'Non renseigné'}
Secteur d'activité : ${application.sector || 'Non renseigné'}
Site Web : ${application.website || 'Non renseigné'}
Message / Motivation : ${application.message || 'Non renseigné'}

---

**RÉPONSE** (en français, signature "Cordialement, L'équipe CACS Africa") :
`;

  const response = await callAI(provider, apiKey, prompt);
  return response.trim();
}

module.exports = { processMembershipApplication };