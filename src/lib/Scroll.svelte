<div class="scroll">
  <span></span><span></span><span></span>
</div>

<style>
  .scroll span {
    position: absolute;
    top: 0;
    left: 50%;
    width: 24px;
    height: 24px;
    margin-left: -12px;
    border-left: 1px solid #fff;
    border-bottom: 1px solid #fff;
    transform: rotate(-45deg);
    animation: arrow 2s infinite;
    opacity: 0;
    box-sizing: border-box;
  }

  .scroll span:nth-of-type(2) {
    top: 16px;
    animation-delay: 0.15s;
  }

  .scroll span:nth-of-type(3) {
    top: 32px;
    animation-delay: 0.3s;
  }

  @keyframes arrow {
    50% {
      opacity: 1;
    }
  }
</style>
