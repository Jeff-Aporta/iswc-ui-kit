// @contexto INDICE.md · agents/specs/foundation/20-componentes-y-vistas.md
// El marcado de la página: se pone donde está este script, antes de seguir leyendo el HTML.
document.currentScript.insertAdjacentHTML('beforebegin', `
<main class="page">
  <iswc-heading level="1">Los desplegables no se salen de la pantalla</iswc-heading>
  <iswc-heading level="3">El disparador pegado a cada esquina de la ventana: el desplegable, el selector, el panel flotante y el globo se voltean o se desplazan para verse COMPLETOS, nunca cortados por el borde.</iswc-heading>
  <iswc-heading level="3">El disparador vive dentro de una caja con <code>overflow: hidden</code>: el desplegable tampoco puede quedar cortado por ella.</iswc-heading>
  <iswc-heading level="3">Los paneles con muchas entradas son mas altos que el hueco que hay junto al disparador: entonces se recortan a ese hueco y hacen scroll interno, sin salirse nunca.</iswc-heading>
</main>

<div class="grupo" data-iswc-surface="paper" id="grupo">
  <div class="casilla" data-c="desplegable">
    <iswc-dropdown id="desplegable" placement="auto">
      <iswc-button slot="trigger" id="ancla-desplegable">Desplegable</iswc-button>
      <iswc-dropdown-item value="1">Primera accion</iswc-dropdown-item>
      <iswc-dropdown-item value="2">Segunda accion</iswc-dropdown-item>
      <iswc-dropdown-item value="3">Tercera accion</iswc-dropdown-item>
      <iswc-dropdown-item value="4">Cuarta accion</iswc-dropdown-item>
      <iswc-dropdown-item value="5">Quinta accion</iswc-dropdown-item>
    </iswc-dropdown>
  </div>

  <div class="casilla" data-c="desplegable-alto">
    <iswc-dropdown id="desplegable-alto" placement="auto">
      <iswc-button slot="trigger" id="ancla-desplegable-alto">Desplegable alto</iswc-button>
      <iswc-dropdown-item value="1">Entrada 1</iswc-dropdown-item>
      <iswc-dropdown-item value="2">Entrada 2</iswc-dropdown-item>
      <iswc-dropdown-item value="3">Entrada 3</iswc-dropdown-item>
      <iswc-dropdown-item value="4">Entrada 4</iswc-dropdown-item>
      <iswc-dropdown-item value="5">Entrada 5</iswc-dropdown-item>
      <iswc-dropdown-item value="6">Entrada 6</iswc-dropdown-item>
      <iswc-dropdown-item value="7">Entrada 7</iswc-dropdown-item>
      <iswc-dropdown-item value="8">Entrada 8</iswc-dropdown-item>
      <iswc-dropdown-item value="9">Entrada 9</iswc-dropdown-item>
      <iswc-dropdown-item value="10">Entrada 10</iswc-dropdown-item>
      <iswc-dropdown-item value="11">Entrada 11</iswc-dropdown-item>
      <iswc-dropdown-item value="12">Entrada 12</iswc-dropdown-item>
      <iswc-dropdown-item value="13">Entrada 13</iswc-dropdown-item>
      <iswc-dropdown-item value="14">Entrada 14</iswc-dropdown-item>
      <iswc-dropdown-item value="15">Entrada 15</iswc-dropdown-item>
      <iswc-dropdown-item value="16">Entrada 16</iswc-dropdown-item>
      <iswc-dropdown-item value="17">Entrada 17</iswc-dropdown-item>
      <iswc-dropdown-item value="18">Entrada 18</iswc-dropdown-item>
      <iswc-dropdown-item value="19">Entrada 19</iswc-dropdown-item>
      <iswc-dropdown-item value="20">Entrada 20</iswc-dropdown-item>
      <iswc-dropdown-item value="21">Entrada 21</iswc-dropdown-item>
      <iswc-dropdown-item value="22">Entrada 22</iswc-dropdown-item>
      <iswc-dropdown-item value="23">Entrada 23</iswc-dropdown-item>
      <iswc-dropdown-item value="24">Entrada 24</iswc-dropdown-item>
      <iswc-dropdown-item value="25">Entrada 25</iswc-dropdown-item>
      <iswc-dropdown-item value="26">Entrada 26</iswc-dropdown-item>
      <iswc-dropdown-item value="27">Entrada 27</iswc-dropdown-item>
      <iswc-dropdown-item value="28">Entrada 28</iswc-dropdown-item>
      <iswc-dropdown-item value="29">Entrada 29</iswc-dropdown-item>
      <iswc-dropdown-item value="30">Entrada 30</iswc-dropdown-item>
    </iswc-dropdown>
  </div>

  <div class="casilla" data-c="selector">
    <iswc-select id="selector" label="Selector">
      <iswc-option value="a">Opcion A</iswc-option>
      <iswc-option value="b">Opcion B</iswc-option>
      <iswc-option value="c">Opcion C</iswc-option>
      <iswc-option value="d">Opcion D</iswc-option>
      <iswc-option value="e">Opcion E</iswc-option>
    </iswc-select>
  </div>

  <div class="casilla" data-c="selector-alto">
    <iswc-select id="selector-alto" label="Selector alto">
      <iswc-option value="o1">Opcion 1</iswc-option>
      <iswc-option value="o2">Opcion 2</iswc-option>
      <iswc-option value="o3">Opcion 3</iswc-option>
      <iswc-option value="o4">Opcion 4</iswc-option>
      <iswc-option value="o5">Opcion 5</iswc-option>
      <iswc-option value="o6">Opcion 6</iswc-option>
      <iswc-option value="o7">Opcion 7</iswc-option>
      <iswc-option value="o8">Opcion 8</iswc-option>
      <iswc-option value="o9">Opcion 9</iswc-option>
      <iswc-option value="o10">Opcion 10</iswc-option>
      <iswc-option value="o11">Opcion 11</iswc-option>
      <iswc-option value="o12">Opcion 12</iswc-option>
      <iswc-option value="o13">Opcion 13</iswc-option>
      <iswc-option value="o14">Opcion 14</iswc-option>
      <iswc-option value="o15">Opcion 15</iswc-option>
      <iswc-option value="o16">Opcion 16</iswc-option>
      <iswc-option value="o17">Opcion 17</iswc-option>
      <iswc-option value="o18">Opcion 18</iswc-option>
      <iswc-option value="o19">Opcion 19</iswc-option>
      <iswc-option value="o20">Opcion 20</iswc-option>
      <iswc-option value="o21">Opcion 21</iswc-option>
      <iswc-option value="o22">Opcion 22</iswc-option>
      <iswc-option value="o23">Opcion 23</iswc-option>
      <iswc-option value="o24">Opcion 24</iswc-option>
      <iswc-option value="o25">Opcion 25</iswc-option>
      <iswc-option value="o26">Opcion 26</iswc-option>
      <iswc-option value="o27">Opcion 27</iswc-option>
      <iswc-option value="o28">Opcion 28</iswc-option>
      <iswc-option value="o29">Opcion 29</iswc-option>
      <iswc-option value="o30">Opcion 30</iswc-option>
    </iswc-select>
  </div>

  <div class="casilla" data-c="popover">
    <iswc-button id="ancla-popover">Panel flotante</iswc-button>
    <iswc-popover id="popover" for="ancla-popover" placement="auto">Contenido del panel flotante</iswc-popover>
  </div>

  <div class="casilla" data-c="popover-alto">
    <iswc-button id="ancla-popover-alto">Panel flotante alto</iswc-button>
    <iswc-popover id="popover-alto" for="ancla-popover-alto" placement="auto">
      <iswc-heading level="6">Linea 1</iswc-heading>
      <iswc-heading level="6">Linea 2</iswc-heading>
      <iswc-heading level="6">Linea 3</iswc-heading>
      <iswc-heading level="6">Linea 4</iswc-heading>
      <iswc-heading level="6">Linea 5</iswc-heading>
      <iswc-heading level="6">Linea 6</iswc-heading>
      <iswc-heading level="6">Linea 7</iswc-heading>
      <iswc-heading level="6">Linea 8</iswc-heading>
      <iswc-heading level="6">Linea 9</iswc-heading>
      <iswc-heading level="6">Linea 10</iswc-heading>
      <iswc-heading level="6">Linea 11</iswc-heading>
      <iswc-heading level="6">Linea 12</iswc-heading>
      <iswc-heading level="6">Linea 13</iswc-heading>
      <iswc-heading level="6">Linea 14</iswc-heading>
      <iswc-heading level="6">Linea 15</iswc-heading>
      <iswc-heading level="6">Linea 16</iswc-heading>
      <iswc-heading level="6">Linea 17</iswc-heading>
      <iswc-heading level="6">Linea 18</iswc-heading>
      <iswc-heading level="6">Linea 19</iswc-heading>
      <iswc-heading level="6">Linea 20</iswc-heading>
      <iswc-heading level="6">Linea 21</iswc-heading>
      <iswc-heading level="6">Linea 22</iswc-heading>
      <iswc-heading level="6">Linea 23</iswc-heading>
      <iswc-heading level="6">Linea 24</iswc-heading>
      <iswc-heading level="6">Linea 25</iswc-heading>
      <iswc-heading level="6">Linea 26</iswc-heading>
      <iswc-heading level="6">Linea 27</iswc-heading>
      <iswc-heading level="6">Linea 28</iswc-heading>
      <iswc-heading level="6">Linea 29</iswc-heading>
      <iswc-heading level="6">Linea 30</iswc-heading>
      <iswc-heading level="6">Linea 31</iswc-heading>
      <iswc-heading level="6">Linea 32</iswc-heading>
      <iswc-heading level="6">Linea 33</iswc-heading>
      <iswc-heading level="6">Linea 34</iswc-heading>
      <iswc-heading level="6">Linea 35</iswc-heading>
      <iswc-heading level="6">Linea 36</iswc-heading>
      <iswc-heading level="6">Linea 37</iswc-heading>
      <iswc-heading level="6">Linea 38</iswc-heading>
      <iswc-heading level="6">Linea 39</iswc-heading>
      <iswc-heading level="6">Linea 40</iswc-heading>
      <iswc-heading level="6">Linea 41</iswc-heading>
      <iswc-heading level="6">Linea 42</iswc-heading>
      <iswc-heading level="6">Linea 43</iswc-heading>
      <iswc-heading level="6">Linea 44</iswc-heading>
      <iswc-heading level="6">Linea 45</iswc-heading>
      <iswc-heading level="6">Linea 46</iswc-heading>
      <iswc-heading level="6">Linea 47</iswc-heading>
      <iswc-heading level="6">Linea 48</iswc-heading>
      <iswc-heading level="6">Linea 49</iswc-heading>
      <iswc-heading level="6">Linea 50</iswc-heading>
      <iswc-heading level="6">Linea 51</iswc-heading>
      <iswc-heading level="6">Linea 52</iswc-heading>
      <iswc-heading level="6">Linea 53</iswc-heading>
      <iswc-heading level="6">Linea 54</iswc-heading>
      <iswc-heading level="6">Linea 55</iswc-heading>
      <iswc-heading level="6">Linea 56</iswc-heading>
      <iswc-heading level="6">Linea 57</iswc-heading>
      <iswc-heading level="6">Linea 58</iswc-heading>
      <iswc-heading level="6">Linea 59</iswc-heading>
      <iswc-heading level="6">Linea 60</iswc-heading>
      <iswc-heading level="6">Linea 61</iswc-heading>
      <iswc-heading level="6">Linea 62</iswc-heading>
      <iswc-heading level="6">Linea 63</iswc-heading>
      <iswc-heading level="6">Linea 64</iswc-heading>
      <iswc-heading level="6">Linea 65</iswc-heading>
      <iswc-heading level="6">Linea 66</iswc-heading>
      <iswc-heading level="6">Linea 67</iswc-heading>
      <iswc-heading level="6">Linea 68</iswc-heading>
      <iswc-heading level="6">Linea 69</iswc-heading>
      <iswc-heading level="6">Linea 70</iswc-heading>
      <iswc-heading level="6">Linea 71</iswc-heading>
      <iswc-heading level="6">Linea 72</iswc-heading>
      <iswc-heading level="6">Linea 73</iswc-heading>
      <iswc-heading level="6">Linea 74</iswc-heading>
      <iswc-heading level="6">Linea 75</iswc-heading>
      <iswc-heading level="6">Linea 76</iswc-heading>
      <iswc-heading level="6">Linea 77</iswc-heading>
      <iswc-heading level="6">Linea 78</iswc-heading>
      <iswc-heading level="6">Linea 79</iswc-heading>
      <iswc-heading level="6">Linea 80</iswc-heading>
      <iswc-heading level="6">Linea 81</iswc-heading>
      <iswc-heading level="6">Linea 82</iswc-heading>
      <iswc-heading level="6">Linea 83</iswc-heading>
      <iswc-heading level="6">Linea 84</iswc-heading>
      <iswc-heading level="6">Linea 85</iswc-heading>
      <iswc-heading level="6">Linea 86</iswc-heading>
      <iswc-heading level="6">Linea 87</iswc-heading>
      <iswc-heading level="6">Linea 88</iswc-heading>
      <iswc-heading level="6">Linea 89</iswc-heading>
      <iswc-heading level="6">Linea 90</iswc-heading>
      <iswc-heading level="6">Linea 91</iswc-heading>
      <iswc-heading level="6">Linea 92</iswc-heading>
      <iswc-heading level="6">Linea 93</iswc-heading>
      <iswc-heading level="6">Linea 94</iswc-heading>
      <iswc-heading level="6">Linea 95</iswc-heading>
      <iswc-heading level="6">Linea 96</iswc-heading>
      <iswc-heading level="6">Linea 97</iswc-heading>
      <iswc-heading level="6">Linea 98</iswc-heading>
      <iswc-heading level="6">Linea 99</iswc-heading>
      <iswc-heading level="6">Linea 100</iswc-heading>
      <iswc-heading level="6">Linea 101</iswc-heading>
      <iswc-heading level="6">Linea 102</iswc-heading>
      <iswc-heading level="6">Linea 103</iswc-heading>
      <iswc-heading level="6">Linea 104</iswc-heading>
      <iswc-heading level="6">Linea 105</iswc-heading>
      <iswc-heading level="6">Linea 106</iswc-heading>
      <iswc-heading level="6">Linea 107</iswc-heading>
      <iswc-heading level="6">Linea 108</iswc-heading>
      <iswc-heading level="6">Linea 109</iswc-heading>
      <iswc-heading level="6">Linea 110</iswc-heading>
      <iswc-heading level="6">Linea 111</iswc-heading>
      <iswc-heading level="6">Linea 112</iswc-heading>
      <iswc-heading level="6">Linea 113</iswc-heading>
      <iswc-heading level="6">Linea 114</iswc-heading>
      <iswc-heading level="6">Linea 115</iswc-heading>
      <iswc-heading level="6">Linea 116</iswc-heading>
      <iswc-heading level="6">Linea 117</iswc-heading>
      <iswc-heading level="6">Linea 118</iswc-heading>
      <iswc-heading level="6">Linea 119</iswc-heading>
      <iswc-heading level="6">Linea 120</iswc-heading>
    </iswc-popover>
  </div>

  <div class="casilla" data-c="globo">
    <iswc-button id="ancla-globo">Globo</iswc-button>
    <iswc-tooltip id="globo" for="ancla-globo" placement="auto">Texto del globo</iswc-tooltip>
  </div>
</div>

<link rel="stylesheet" href="./index.css">
`);
