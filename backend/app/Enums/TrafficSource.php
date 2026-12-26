<?php

namespace App\Enums;

/** D'où vient le visiteur. « equipe » : demande saisie par l'équipe, jamais envoyée par le site. */
enum TrafficSource: string
{
    case Google = 'google';
    case Facebook = 'facebook';
    case Instagram = 'instagram';
    case WhatsApp = 'whatsapp';
    case Direct = 'direct';
    case Autre = 'autre';
    case Equipe = 'equipe';
}
