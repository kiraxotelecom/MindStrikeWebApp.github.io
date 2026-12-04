/* MindStrike 2: Nexus — blocked words for player names (used by nxname.js).
   sub  = blocked anywhere in the name, even with spaces/dots/leetspeak removed ("f u c k", "sh1t").
   word = blocked only as a whole word (short words that hide inside nice words: "ass" in "class").
   Luganda/Swahili entries are a basic starter list; ask a native speaker to review and extend it. */
window.NXBAD={
 sub:['fuck','fuk','fuq','phuck','fck','shit','shyt','bitch','biatch','cunt','nigg','nigga','pussy','whore','slut','wank','asshole','arsehole',
  'bastard','blowjob','dildo','jizz','porn','penis','vagina','rapist','hitler','faggot','retard','motherf','boob','bollock','bellend','skank',
  'horny','milf','tranny','wetback','kkk','isis',
  /* Swahili */'mkundu','msenge','kumbavu','kumbafu','kumamako','kumanyoko',
  /* Luganda */'mbolo','nyoko'],
 word:['ass','asses','arse','sex','sexy','fag','fags','cock','cocks','dick','dicks','anal','anus','tit','tits','titty','rape','raped','nazi','nazis',
  'poop','cum','piss','twat','prick','knob','hoe','hoes','thot','nude','nudes','naked','boner','crap','damn','homo','dyke','spic','chink','kike',
  'coon','paki','stfu','wtf','gtfo','kys','kill','killyou','die','suck','sucks','sucker',
  /* Swahili */'kuma','malaya','mavi','mboo','matako','shoga','fala',
  /* Luganda */'musiru','omusiru','bbiina']
};
