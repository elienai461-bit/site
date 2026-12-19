/* Contabilidade e Assessoria Nunes — comportamento do site (sem bibliotecas). */
{
  const ZAP = '553173003477';
  const EMAIL = 'contato@contabilassessorianunes.com.br';
  const textos = {
    geral: 'Olá! Vim pelo site da Contabilidade Nunes e gostaria de falar com um contador.',
    abrir: 'Olá! Vim pelo site e quero abrir uma empresa.',
    trocar: 'Olá! Vim pelo site e quero trocar de contador.',
    analise: 'Olá! Fiz a simulação do Simples Nacional no site e quero uma análise da minha empresa.'
  };
  const linkZap = t => 'https://wa.me/' + ZAP + '?text=' + encodeURIComponent(t);
  const $ = id => document.getElementById(id);

  for (const a of document.querySelectorAll('[data-zap]')) {
    const t = textos[a.dataset.zap];
    if (t) a.href = linkZap(t);
  }

  const ano = $('ano');
  if (ano) ano.textContent = String(new Date().getFullYear());

  /* menu no celular */
  const botaoMenu = $('abre-menu'), menu = $('menu');
  if (botaoMenu && menu) {
    botaoMenu.addEventListener('click', () => {
      const aberto = menu.classList.toggle('aberto');
      botaoMenu.setAttribute('aria-expanded', String(aberto));
      botaoMenu.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
    });
    menu.addEventListener('click', e => {
      if (e.target.closest('a')) { menu.classList.remove('aberto'); botaoMenu.setAttribute('aria-expanded', 'false'); }
    });
  }

  /* abas de "Como funciona" */
  const abas = [...document.querySelectorAll('[role=tab]')];
  const escolher = aba => {
    for (const a of abas) {
      const sel = a === aba;
      a.setAttribute('aria-selected', String(sel));
      a.tabIndex = sel ? 0 : -1;
      $(a.getAttribute('aria-controls')).hidden = !sel;
    }
  };
  abas.forEach((a, i) => {
    a.addEventListener('click', () => escolher(a));
    a.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      const prox = abas[(i + d + abas.length) % abas.length];
      escolher(prox); prox.focus();
    });
  });

  /* simulador do Simples Nacional — tabelas da LC 123/2006 (redação da LC 155/2016) */
  const FAIXAS = [180000, 360000, 720000, 1800000, 3600000, 4800000];
  const ANEXOS = {
    I:   [[4.00, 0], [7.30, 5940], [9.50, 13860], [10.70, 22500], [14.30, 87300], [19.00, 378000]],
    II:  [[4.50, 0], [7.80, 5940], [10.00, 13860], [11.20, 22500], [14.70, 85500], [30.00, 720000]],
    III: [[6.00, 0], [11.20, 9360], [13.50, 17640], [16.00, 35640], [21.00, 125640], [33.00, 648000]],
    IV:  [[4.50, 0], [9.00, 8100], [10.20, 12420], [14.00, 39780], [22.00, 183780], [33.00, 828000]],
    V:   [[15.50, 0], [18.00, 4500], [19.50, 9900], [20.50, 17100], [23.00, 62100], [30.50, 540000]]
  };
  const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const pct = v => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%';
  const num = s => {
    s = String(s || '').replace(/[^\d,.-]/g, '');
    if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    const v = parseFloat(s);
    return Number.isFinite(v) && v > 0 ? v : 0;
  };
  const fmt = v => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const calc = $('calc');
  if (calc) {
    const ativ = $('c-atividade'), rbt = $('c-rbt12'), mes = $('c-mes'), folha = $('c-folha');
    const campoFolha = $('c-folha-campo'), saida = $('c-resultado'), alerta = $('c-alerta');
    const linha = (rot, val, fim) => '<div' + (fim ? ' class="fim"' : '') + '><dt>' + esc(rot) + '</dt><dd>' + esc(val) + '</dd></div>';

    const simular = () => {
      const tipo = ativ.value;
      campoFolha.hidden = tipo !== 'FR';
      const r12 = num(rbt.value), rm = num(mes.value), fl = num(folha.value);
      let avisos = [], linhas = '';
      if (!r12 || !rm) {
        saida.innerHTML = linha('Alíquota efetiva', '—') + linha('DAS estimado do mês', '—', true);
        alerta.textContent = 'Informe o faturamento dos últimos 12 meses e o do mês.';
        return;
      }
      if (r12 > 4800000) {
        saida.innerHTML = linha('Alíquota efetiva', '—') + linha('DAS estimado do mês', '—', true);
        alerta.textContent = 'Acima de R$ 4,8 milhões em 12 meses a empresa sai do Simples Nacional. Fale com a gente para planejar o Lucro Presumido ou o Lucro Real.';
        return;
      }
      let anexo = tipo;
      if (tipo === 'FR') {
        const fator = fl / r12;
        anexo = fator >= 0.28 ? 'III' : 'V';
        linhas += linha('Fator R (folha ÷ faturamento)', pct(fator * 100));
        avisos.push(anexo === 'III'
          ? 'Com Fator R de 28% ou mais, a empresa é tributada pelo Anexo III.'
          : 'Com Fator R abaixo de 28%, a empresa cai no Anexo V. Um pró-labore planejado pode mudar isso.');
      }
      const f = FAIXAS.findIndex(lim => r12 <= lim);
      const [nominal, deduzir] = ANEXOS[anexo][f];
      const efetiva = ((r12 * nominal / 100) - deduzir) / r12 * 100;
      const das = rm * efetiva / 100;
      linhas += linha('Anexo e faixa', 'Anexo ' + anexo + ', ' + (f + 1) + 'ª faixa');
      linhas += linha('Alíquota nominal', pct(nominal));
      linhas += linha('Parcela a deduzir', brl.format(deduzir));
      linhas += linha('Alíquota efetiva', pct(efetiva));
      linhas += linha('DAS estimado do mês', brl.format(das), true);
      if (r12 > 3600000) avisos.push('Acima de R$ 3,6 milhões, o ICMS e o ISS deixam de ser pagos no DAS e são recolhidos à parte.');
      saida.innerHTML = linhas;
      alerta.textContent = avisos.join(' ');
    };
    calc.addEventListener('input', simular);
    calc.addEventListener('change', simular);
    calc.addEventListener('submit', e => e.preventDefault());
    for (const c of [rbt, mes, folha]) c.addEventListener('blur', () => { const v = num(c.value); if (v) c.value = fmt(v); });
    simular();
  }

  /* envio por e-mail pelo FormSubmit (grátis, sem conta) */
  const enviarEmail = async campos => {
    const r = await fetch('https://formsubmit.co/ajax/' + EMAIL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(Object.assign({ _template: 'table', _captcha: 'false' }, campos))
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || String(j.success) !== 'true') throw new Error(j.message || 'falha');
  };
  const avisador = el => (txt, tipo) => { el.textContent = txt; el.className = tipo || ''; };

  /* formulário de contato: envia por e-mail ou abre o WhatsApp */
  const form = $('form');
  if (form) {
    const avisar = avisador($('f-status')), enviar = $('f-enviar');
    const dados = () => ({
      nome: $('f-nome').value.trim(),
      telefone: $('f-tel').value.trim(),
      email: $('f-email').value.trim(),
      assunto: $('f-assunto').value,
      mensagem: $('f-msg').value.trim()
    });
    const valido = d => {
      if (!d.nome) { avisar('Informe o seu nome.', 'erro'); $('f-nome').focus(); return false; }
      if (!d.telefone && !d.email) { avisar('Informe um WhatsApp, telefone ou e-mail para a resposta.', 'erro'); $('f-tel').focus(); return false; }
      if (d.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) { avisar('Confira o e-mail digitado.', 'erro'); $('f-email').focus(); return false; }
      return true;
    };
    const textoZap = d => 'Olá! Sou ' + d.nome + '. Assunto: ' + d.assunto + '.' + (d.mensagem ? ' ' + d.mensagem : '') + (d.email ? ' E-mail: ' + d.email + '.' : '');

    $('f-zap').addEventListener('click', () => {
      const d = dados();
      if (!d.nome) { avisar('Informe o seu nome.', 'erro'); $('f-nome').focus(); return; }
      window.open(linkZap(textoZap(d)), '_blank', 'noopener');
      avisar('Abrimos o WhatsApp com a sua mensagem. É só tocar em enviar.', 'ok');
    });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const d = dados();
      if (!valido(d) || $('f-mel').value) return;
      enviar.disabled = true;
      avisar('Enviando…');
      try {
        await enviarEmail({
          Nome: d.nome, Telefone: d.telefone, 'E-mail': d.email || '(não informado)', Assunto: d.assunto, Mensagem: d.mensagem || '(sem mensagem)',
          _subject: 'Contato pelo site: ' + d.assunto + ' — ' + d.nome, _replyto: d.email || undefined
        });
        form.reset();
        avisar('Mensagem enviada. Respondemos em breve pelo contato que você deixou.', 'ok');
      } catch {
        avisar('Não conseguimos enviar agora. Use o WhatsApp ou escreva para ' + EMAIL + '.', 'erro');
      } finally {
        enviar.disabled = false;
      }
    });
  }

  /* avaliação dos clientes */
  const aval = $('avaliacao');
  if (aval) {
    const avisar = avisador($('a-status')), enviar = $('a-enviar');
    aval.addEventListener('submit', async e => {
      e.preventDefault();
      const nota = (aval.querySelector('input[name=nota]:checked') || {}).value;
      const nome = $('a-nome').value.trim(), empresa = $('a-empresa').value.trim(), texto = $('a-texto').value.trim();
      if (!nota) { avisar('Escolha uma nota de 1 a 5 estrelas.', 'erro'); $('a-n5').focus(); return; }
      if (!nome) { avisar('Informe o seu nome.', 'erro'); $('a-nome').focus(); return; }
      if ($('a-mel').value) return;
      enviar.disabled = true;
      avisar('Enviando…');
      try {
        await enviarEmail({
          Nota: nota + ' de 5', Nome: nome, Empresa: empresa || '(não informada)', Comentário: texto || '(sem comentário)',
          'Pode publicar no site': $('a-publicar').checked ? 'Sim' : 'Não',
          _subject: 'Avaliação pelo site: ' + nota + ' estrelas — ' + nome
        });
        aval.reset();
        avisar('Obrigado pela avaliação. Ela chegou ao escritório.', 'ok');
      } catch {
        avisar('Não conseguimos enviar agora. Se preferir, mande a sua avaliação pelo WhatsApp.', 'erro');
      } finally {
        enviar.disabled = false;
      }
    });
  }
}
