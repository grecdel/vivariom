// Dernière enveloppe : une démonstration ne déclenche ni récompense, ni notification.
{
  const campaignWin=win,campaignLoss=lose;
  function finishReplay(success){
    clearTimeout(tutorialTimer);endTuto(false);paused=true;state='end';
    $('carnet').style.display='none';$('end').style.display='flex';
    $('endtxt').innerHTML=success?'<h1>Tutoriel réussi !</h1>':'<h1>Fin de l’essai</h1>';
    $('bnext').style.display='none'
  }
  win=function(){return TUTO_NOSAVE?finishReplay(true):campaignWin()};
  lose=function(message){return TUTO_NOSAVE?finishReplay(false):campaignLoss(message)}
}
